#!/usr/bin/env python3
"""
Generate timed captions (.srt + 9:16 safe-area .ass) and voiceover audio (.wav)
using Google Gemini APIs only (zero external dependencies).

Usage:
  python scripts/generate_gemini_audio_captions.py
  python scripts/generate_gemini_audio_captions.py --package outputs/VID-2026-0015/prompt-package-v1.json
  python scripts/generate_gemini_audio_captions.py --captions-only
  python scripts/generate_gemini_audio_captions.py --audio-only
  python scripts/generate_gemini_audio_captions.py --dry-run
"""

import argparse
import base64
import json
import os
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
import wave
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
DEFAULT_PACKAGE = ROOT_DIR / "outputs" / "VID-2026-0015" / "prompt-package-v1.json"
API_BASE = "https://generativelanguage.googleapis.com/v1beta"


def load_dotenv(env_path: Path) -> None:
    if not env_path.exists():
        return
    for raw_line in env_path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, val = line.split("=", 1)
        key = key.strip()
        val = val.strip()
        if (val.startswith('"') and val.endswith('"')) or (val.startswith("'") and val.endswith("'")):
            val = val[1:-1]
        if key and key not in os.environ:
            os.environ[key] = val


def post_json_with_retry(url: str, api_key: str, payload: dict, retries: int = 3) -> dict:
    data = json.dumps(payload).encode("utf-8")
    headers = {"Content-Type": "application/json", "x-goog-api-key": api_key}
    for attempt in range(retries + 1):
        req = urllib.request.Request(url, data=data, headers=headers, method="POST")
        try:
            with urllib.request.urlopen(req, timeout=120) as resp:
                return json.loads(resp.read().decode("utf-8"))
        except urllib.error.HTTPError as err:
            body = err.read().decode("utf-8", errors="replace")
            is_daily_exhausted = "PerDay" in body or "limit: 0" in body
            if err.code in (429, 503) and not is_daily_exhausted and attempt < retries:
                time.sleep(2.0 * (attempt + 1))
                continue
            raise RuntimeError(f"Gemini API error ({err.code}): {body}") from err
    raise RuntimeError("Exceeded retry attempts.")


def format_srt_time(sec: float) -> str:
    total_ms = max(0, round(sec * 1000))
    h = total_ms // 3600000
    m = (total_ms % 3600000) // 60000
    s = (total_ms % 60000) // 1000
    ms = total_ms % 1000
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def format_ass_time(sec: float) -> str:
    total_cs = max(0, round(sec * 100))
    h = total_cs // 360000
    m = (total_cs % 360000) // 6000
    s = (total_cs % 6000) // 100
    cs = total_cs % 100
    return f"{h}:{m:02d}:{s:02d}.{cs:02d}"


def to_srt(segments: list[dict]) -> str:
    blocks = []
    for idx, seg in enumerate(segments, start=1):
        blocks.append(
            f"{idx}\n{format_srt_time(float(seg['start']))} --> {format_srt_time(float(seg['end']))}\n{seg['text']}\n"
        )
    return "\n".join(blocks)


def to_ass(segments: list[dict]) -> str:
    header = """[Script Info]
Title: meelTe 9:16 Safe-Area Captions
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Default,Poppins,54,&H00FFFFFF,&H0011A7FE,&H001A1A1A,&H99000000,1,0,0,0,100,100,0,0,1,4,2,2,80,80,620,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text"""

    events = []
    for seg in segments:
        highlighted = re.sub(r"\bmeelTe\b", r"{\\c&H0011A7FE&}meelTe{\\c&H00FFFFFF&}", seg["text"])
        events.append(
            f"Dialogue: 0,{format_ass_time(float(seg['start']))},{format_ass_time(float(seg['end']))},Default,,0,0,0,,{highlighted}"
        )
    return header + "\n" + "\n".join(events) + "\n"


def fallback_split_beats(beats: list[dict]) -> list[dict]:
    segments: list[dict] = []
    for beat in beats:
        parts = [p.strip() for p in re.split(r"\s*/\s*", str(beat.get("caption", ""))) if p.strip()]
        start = float(beat["start"])
        end = float(beat["end"])
        if len(parts) <= 1:
            segments.append({"start": start, "end": end, "text": parts[0] if parts else ""})
        else:
            span = (end - start) / len(parts)
            for idx, text in enumerate(parts):
                segments.append({
                    "start": round(start + idx * span, 2),
                    "end": round(start + (idx + 1) * span, 2),
                    "text": text,
                })
    return segments


def generate_caption_segments_with_gemini(api_key: str, model: str, beats: list[dict]) -> list[dict]:
    fallback_models = [model]
    for alt in ("gemini-2.5-flash-lite", "gemini-2.5-flash"):
        if alt not in fallback_models:
            fallback_models.append(alt)

    prompt = (
        "Split each caption beat into crisp, mobile-readable subtitle segments (2 to 6 words per segment) "
        "that fit cleanly within the beat's exact start and end timestamps.\n"
        "Rules:\n"
        "- Keep every word exact (do NOT rewrite or translate).\n"
        '- Preserve exact spelling "meelTe".\n'
        '- Return a JSON array of objects: [{"start": number, "end": number, "text": string}].\n\n'
        f"Beats:\n{json.dumps(beats, indent=2)}"
    )
    payload = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {"responseMimeType": "application/json", "temperature": 0.1},
    }

    for candidate_model in fallback_models:
        url = f"{API_BASE}/models/{urllib.parse.quote(candidate_model, safe='')}:generateContent"
        try:
            data = post_json_with_retry(url, api_key, payload)
            raw_text = data.get("candidates", [{}])[0].get("content", {}).get("parts", [{}])[0].get("text")
            if not raw_text:
                raise RuntimeError("Gemini caption response missing text payload.")
            parsed = json.loads(raw_text)
            if not isinstance(parsed, list) or not parsed:
                raise RuntimeError("Gemini caption response did not return a non-empty JSON array.")
            return parsed
        except Exception as err:
            print(f"[captions fallback] {candidate_model} failed ({err}); trying next option...", file=sys.stderr)

    print("[captions fallback] All Gemini text models unavailable; using deterministic beat splitter.", file=sys.stderr)
    return fallback_split_beats(beats)


def generate_tts_wav(api_key: str, model: str, voice: str, text: str, dest_path: Path) -> None:
    fallback_models = [model]
    for alt in (
        "gemini-3.8-flash-tts",
        "gemini-3.8-flash-lite-tts",
        "gemini-3.1-flash-tts-preview",
        "gemini-2.5-flash-preview-tts",
        "gemini-2.5-pro-preview-tts",
    ):
        if alt not in fallback_models:
            fallback_models.append(alt)

    payload = {
        "contents": [{"parts": [{"text": text}]}],
        "generationConfig": {
            "responseModalities": ["AUDIO"],
            "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voice}}},
        },
    }

    inline = None
    last_err: Exception | None = None
    last_data = None
    for candidate_model in fallback_models:
        url = f"{API_BASE}/models/{urllib.parse.quote(candidate_model, safe='')}:generateContent"
        for attempt in range(3):
            try:
                data = post_json_with_retry(url, api_key, payload)
                last_data = data
                parts = data.get("candidates", [{}])[0].get("content", {}).get("parts", [])
                inline = next((p["inlineData"] for p in parts if p.get("inlineData", {}).get("data")), None)
                if inline:
                    break
                time.sleep(2.0 * (attempt + 1))
            except RuntimeError as err:
                last_err = err
                if any(tok in str(err) for tok in ("429", "404", "503", "RESOURCE_EXHAUSTED", "UNAVAILABLE")):
                    print(f"[tts fallback] {candidate_model} failed ({err}); trying next model...", file=sys.stderr)
                    break
                raise
        if inline:
            break

    if not inline:
        if last_err:
            raise last_err
        raise RuntimeError(f"Gemini TTS missing audio inlineData after retries: {last_data}")

    raw_bytes = base64.b64decode(inline["data"])
    mime = inline.get("mimeType", "audio/L16;rate=24000")
    rate_match = re.search(r"rate=(\d+)", mime, re.IGNORECASE)
    sample_rate = int(rate_match.group(1)) if rate_match else 24000

    dest_path.parent.mkdir(parents=True, exist_ok=True)
    if "wav" in mime.lower():
        dest_path.write_bytes(raw_bytes)
    else:
        with wave.open(str(dest_path), "wb") as wf:
            wf.setnchannels(1)
            wf.setsampwidth(2)
            wf.setframerate(sample_rate)
            wf.writeframes(raw_bytes)


def main() -> None:
    load_dotenv(ROOT_DIR / ".env")

    parser = argparse.ArgumentParser(description="Generate Gemini captions and TTS voiceover audio.")
    parser.add_argument("--package", type=Path, default=DEFAULT_PACKAGE, help="Prompt package JSON path")
    parser.add_argument("--text-model", default=os.environ.get("GEMINI_TEXT_MODEL", "gemini-3.5-flash-lite"))
    parser.add_argument("--tts-model", default=os.environ.get("GEMINI_TTS_MODEL", "gemini-2.5-flash-preview-tts"))
    parser.add_argument("--voice", default=os.environ.get("GEMINI_TTS_VOICE", "Kore"))
    parser.add_argument("--captions-only", action="store_true", help="Only generate .srt and .ass captions")
    parser.add_argument("--audio-only", action="store_true", help="Only generate .wav voiceover clips")
    parser.add_argument("--overwrite", action="store_true", help="Overwrite existing audio/caption files")
    parser.add_argument("--dry-run", action="store_true", help="Write deterministic captions without calling Gemini API")
    args = parser.parse_args()

    pkg_path = args.package.resolve()
    if not pkg_path.exists():
        print(f"Prompt package not found: {pkg_path}", file=sys.stderr)
        sys.exit(1)

    pkg = json.loads(pkg_path.read_text(encoding="utf-8"))
    req_id = pkg.get("request_id", "default")
    beats = pkg.get("caption_plan", {}).get("overlay_beats", [])
    if not beats:
        print("No caption_plan.overlay_beats found in prompt package.", file=sys.stderr)
        sys.exit(1)

    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not args.dry_run and not api_key:
        print("Missing GEMINI_API_KEY. Set it in your environment or in a local .env file.", file=sys.stderr)
        sys.exit(1)

    captions_dir = ROOT_DIR / "outputs" / req_id / "captions"
    audio_dir = ROOT_DIR / "outputs" / req_id / "audio"

    if not args.audio_only:
        segments = (
            fallback_split_beats(beats)
            if args.dry_run
            else generate_caption_segments_with_gemini(api_key, args.text_model, beats)
        )
        captions_dir.mkdir(parents=True, exist_ok=True)
        srt_path = captions_dir / "captions.srt"
        ass_path = captions_dir / "captions.ass"
        srt_path.write_text(to_srt(segments), encoding="utf-8")
        ass_path.write_text(to_ass(segments), encoding="utf-8")
        print(f"[captions] Wrote {srt_path.relative_to(ROOT_DIR)} and {ass_path.relative_to(ROOT_DIR)} ({len(segments)} segments).")

    if not args.captions_only:
        phonetic_brand = pkg.get("audio_instructions", {}).get("brand_pronunciation_phonetic", "Milday")
        manifest = []
        audio_dir.mkdir(parents=True, exist_ok=True)
        manifest_path = audio_dir / "voiceover_manifest.json"
        try:
            for idx, beat in enumerate(beats, start=1):
                spoken_text = re.sub(r"\s*/\s*", " ... ", str(beat.get("caption", "")))
                spoken_text = re.sub(r"\bmeelTe\b", phonetic_brand, spoken_text)
                file_name = f"beat_{idx}.wav"
                dest_path = audio_dir / file_name

                manifest.append({
                    "beat": idx,
                    "start": beat["start"],
                    "end": beat["end"],
                    "spoken_text": spoken_text,
                    "file": file_name,
                })

                if args.dry_run:
                    print(f'[audio dry-run] {file_name} ({beat["start"]}s-{beat["end"]}s): "{spoken_text}"')
                    continue

                if dest_path.exists() and not args.overwrite:
                    print(f"[skip] {file_name} already exists (pass --overwrite to replace).")
                    continue

                generate_tts_wav(api_key, args.tts_model, args.voice, spoken_text, dest_path)
                print(f"[audio] Saved {dest_path.relative_to(ROOT_DIR)}")
        finally:
            manifest_path.write_text(json.dumps(manifest, indent=2), encoding="utf-8")
            print(f"[audio] Wrote {manifest_path.relative_to(ROOT_DIR)}")


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        print(f"\nError: {exc}", file=sys.stderr)
        sys.exit(1)
