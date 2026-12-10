#!/usr/bin/env python3
"""
Generate raw character shots (shot1.mp4, shot2.mp4, ...) via Google Gemini Veo API
directly from a meelTe prompt-package JSON file (zero external dependencies).

Usage:
  python scripts/generate_veo_shots.py
  python scripts/generate_veo_shots.py --package outputs/VID-2026-0015/prompt-package-v1.json
  python scripts/generate_veo_shots.py --shot s1 --overwrite
  python scripts/generate_veo_shots.py --list-models
  python scripts/generate_veo_shots.py --dry-run
"""

import argparse
import json
import os
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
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


def http_json(url: str, api_key: str, payload: dict | None = None, timeout: int = 60) -> dict:
    data = json.dumps(payload).encode("utf-8") if payload is not None else None
    headers = {"x-goog-api-key": api_key}
    if data is not None:
        headers["Content-Type"] = "application/json"
    req = urllib.request.Request(url, data=data, headers=headers, method="POST" if data is not None else "GET")
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as err:
        body = err.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"Veo API error ({err.code}): {body}") from err


def download_file(url: str, api_key: str, dest: Path) -> None:
    req = urllib.request.Request(url, headers={"x-goog-api-key": api_key})
    try:
        with urllib.request.urlopen(req, timeout=180) as resp:
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_bytes(resp.read())
    except urllib.error.HTTPError as err:
        body = err.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"Download failed ({err.code}) for {url}: {body}") from err


def map_veo_duration(target_seconds: float, is_omni: bool = False) -> int:
    if is_omni:
        return max(3, min(15, round(target_seconds)))
    if target_seconds <= 4:
        return 4
    if target_seconds <= 6:
        return 6
    return 8


def output_filename(shot_id: str, index: int) -> str:
    m = re.match(r"^s(\d+)$", shot_id or "", re.IGNORECASE)
    if m:
        return f"shot{m.group(1)}.mp4"
    return f"{shot_id or f'shot{index + 1}'}.mp4"


def find_overlay_beat(pkg: dict, shot: dict) -> dict | None:
    beats = pkg.get("caption_plan", {}).get("overlay_beats", [])
    shot_start = float(shot.get("start", 0))
    for beat in beats:
        if abs(float(beat.get("start", -999)) - shot_start) < 0.5:
            return beat
    return None


def build_shot_prompt(pkg: dict, shot: dict, with_audio: bool) -> str:
    detailed = next(
        (p for p in pkg.get("per_shot_ai_prompts", []) if p.get("shot_id") == shot.get("id")),
        None,
    )
    parts: list[str] = []

    if detailed and detailed.get("prompt"):
        parts.append(detailed["prompt"])
    else:
        lock = pkg.get("shared_continuity_lock", {})
        if pkg.get("visual_style"):
            parts.append(f"Visual Style: {pkg['visual_style']}, photorealistic live-action commercial, cinematic 4K.")
        settings = lock.get("settings", {})
        setting_key = shot.get("setting")
        if setting_key and setting_key in settings:
            parts.append(f"Setting ({setting_key}): {settings[setting_key]}")
        chars = lock.get("characters", [])
        if chars:
            char_lines = [
                f"- {c['name']} ({c['age']}): {c['appearance']}. Wardrobe: {c['wardrobe']}."
                + (f" Props: {c['props']}." if c.get("props") else "")
                for c in chars
            ]
            parts.append("Characters:\n" + "\n".join(char_lines))
        if shot.get("framing"):
            parts.append(f"Framing: {shot['framing']}")
        if shot.get("action"):
            parts.append(f"Action: {shot['action']}")
        if shot.get("camera"):
            parts.append(f"Camera: {shot['camera']}")
        parts.append("Strict Rule: Do NOT render any text, subtitles, logos, watermarks, or readable phone screens.")

    if with_audio:
        beat = find_overlay_beat(pkg, shot)
        if beat and beat.get("caption"):
            spoken = re.sub(r"\bmeelTe\b", "Milday", beat["caption"])
            parts.append(
                f'7. AUDIO & DIALOGUE: Natural spoken dialogue in clear Indian Hinglish: "{spoken}". '
                "Subtle realistic room ambience and natural foley matching the action."
            )

    return "\n\n".join(parts)


def extract_omni_video_uri(resp: dict) -> str | None:
    for step in resp.get("steps", []):
        if step.get("type") == "model_output":
            for item in step.get("content", []):
                if item.get("type") == "video" and item.get("uri"):
                    return item["uri"]
    for item in resp.get("outputs", []):
        if item.get("type") == "video" and item.get("uri"):
            return item["uri"]
    return None


def generate_omni_shot(
    api_key: str,
    model: str,
    prompt: str,
    aspect_ratio: str,
    resolution: str,
    duration_sec: int,
    dest_path: Path,
) -> None:
    payload = {
        "model": model,
        "input": [{"type": "text", "text": prompt}],
        "response_format": {
            "type": "video",
            "delivery": "uri",
            "aspect_ratio": aspect_ratio,
            "duration": f"{duration_sec}s",
            "resolution": resolution,
        },
    }
    resp = http_json(f"{API_BASE}/interactions", api_key, payload, timeout=600)
    interaction_id = resp.get("id")
    status = str(resp.get("status", "")).lower()

    if interaction_id and status in ("in_progress", "queued", "running", "pending"):
        deadline = time.time() + 600
        while time.time() < deadline:
            time.sleep(10)
            resp = http_json(f"{API_BASE}/interactions/{urllib.parse.quote(interaction_id, safe='')}", api_key, timeout=60)
            status = str(resp.get("status", "")).lower()
            if status in ("completed", "succeeded", "done") or extract_omni_video_uri(resp):
                break
            if status in ("failed", "cancelled", "error"):
                raise RuntimeError(f"Interaction {interaction_id} failed: {resp.get('error') or resp}")
            print(".", end="", flush=True)
        else:
            raise TimeoutError(f"Timed out waiting for interaction {interaction_id}")

    video_uri = extract_omni_video_uri(resp)
    if not video_uri:
        raise RuntimeError(f"No video URI returned from {model}: {resp}")

    file_match = re.search(r"files/([a-zA-Z0-9_-]+)", video_uri)
    if file_match:
        file_id = file_match.group(1)
        deadline = time.time() + 180
        while time.time() < deadline:
            meta = http_json(f"{API_BASE}/files/{file_id}", api_key, timeout=60)
            state = str(meta.get("state", "")).upper()
            if state == "ACTIVE":
                break
            if state == "FAILED":
                raise RuntimeError(f"Generated file {file_id} failed processing: {meta}")
            time.sleep(3)
        download_url = f"{API_BASE}/files/{file_id}:download?alt=media"
        download_file(download_url, api_key, dest_path)
    else:
        download_file(video_uri, api_key, dest_path)


def main() -> None:
    load_dotenv(ROOT_DIR / ".env")

    env_model = os.environ.get("VEO_MODEL", "").strip()
    if not env_model or env_model in ("veo-3.1-generate-preview", "veo-3.1-fast-generate-preview", "veo-3.1-lite-generate-preview"):
        default_model = "gemini-omni-1.2-flash"
    else:
        default_model = env_model

    parser = argparse.ArgumentParser(description="Generate character shots via Gemini Omni / Veo from a meelTe prompt package.")
    parser.add_argument("--package", type=Path, default=DEFAULT_PACKAGE, help="Prompt package JSON path")
    parser.add_argument("--out-dir", type=Path, default=None, help="Output directory (default: outputs/<request_id>/clips)")
    parser.add_argument("--model", default=default_model, help="Video model name (default: gemini-omni-1.2-flash)")
    parser.add_argument("--aspect-ratio", default=None, help="Override aspectRatio (default from package, e.g. 9:16)")
    parser.add_argument("--resolution", default="720p", help="Video resolution (720p or 1080p)")
    parser.add_argument("--shot", dest="shot_filter", default=None, help="Generate only one shot id (e.g. s1 or shot1)")
    parser.add_argument("--no-audio", action="store_true", help="Omit spoken dialogue/SFX cues from Veo prompt")
    parser.add_argument("--list-models", action="store_true", help="List available Veo/video models for this API key")
    parser.add_argument("--overwrite", action="store_true", help="Overwrite existing .mp4 files")
    parser.add_argument("--dry-run", action="store_true", help="Print prompts without calling the API")
    args = parser.parse_args()

    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not args.dry_run and not api_key:
        print("Missing GEMINI_API_KEY. Set it in your environment or in a local .env file.", file=sys.stderr)
        sys.exit(1)

    if args.list_models:
        data = http_json(f"{API_BASE}/models", api_key)
        veo_models = [
            {"name": m.get("name"), "methods": m.get("supportedGenerationMethods")}
            for m in data.get("models", [])
            if re.search(r"veo|video|omni", m.get("name", ""), re.IGNORECASE)
        ]
        print("Available video/Veo models:", json.dumps(veo_models, indent=2))
        return

    pkg_path = args.package.resolve()
    if not pkg_path.exists():
        print(f"Prompt package not found: {pkg_path}", file=sys.stderr)
        sys.exit(1)

    pkg = json.loads(pkg_path.read_text(encoding="utf-8"))
    out_dir = args.out_dir or (ROOT_DIR / "outputs" / pkg.get("request_id", "default") / "clips")
    aspect_ratio = args.aspect_ratio or pkg.get("target_aspect_ratio", "9:16")
    model_shots = [s for s in pkg.get("shot_plan", []) if s.get("renderer") == "model"]

    if args.shot_filter:
        sf = args.shot_filter.lower()
        selected = [
            s for i, s in enumerate(model_shots)
            if s.get("id", "").lower() == sf or output_filename(s.get("id", ""), i).replace(".mp4", "").lower() == sf
        ]
    else:
        selected = model_shots

    if not selected:
        print("No matching model-rendered shots found in prompt package.", file=sys.stderr)
        sys.exit(1)

    print(f"Package: {pkg_path.relative_to(ROOT_DIR)}")
    print(f"Out Dir: {out_dir.relative_to(ROOT_DIR)}")
    print(f"Model:   {args.model} | Aspect Ratio: {aspect_ratio} | Resolution: {args.resolution} | Audio: {not args.no_audio}")
    print(f"Shots:   {', '.join(s.get('id', '') for s in selected)}\n")

    is_omni = "omni" in args.model.lower()
    for i, shot in enumerate(selected):
        shot_id = shot.get("id", f"s{i + 1}")
        file_name = output_filename(shot_id, i)
        dest_path = out_dir / file_name
        duration_sec = map_veo_duration(float(shot.get("duration") or 6), is_omni=is_omni)
        prompt = build_shot_prompt(pkg, shot, with_audio=not args.no_audio)

        if dest_path.exists() and not args.overwrite and not args.dry_run:
            print(f"[skip] {file_name} already exists (pass --overwrite to replace).")
            continue

        if args.dry_run:
            print(f"=== [DRY RUN] {shot_id} -> {file_name} ({duration_sec}s) ===")
            print(prompt)
            print(f"\nNegative Prompt: {pkg.get('negative_prompt', '(none)')}\n")
            continue

        print(f"[gen] {shot_id} -> {file_name} ({duration_sec}s) ", end="", flush=True)
        if is_omni:
            if pkg.get("negative_prompt"):
                prompt = f"{prompt}\n\nNegative constraints: {pkg['negative_prompt']}"
            generate_omni_shot(
                api_key=api_key,
                model=args.model,
                prompt=prompt,
                aspect_ratio=aspect_ratio,
                resolution=args.resolution,
                duration_sec=duration_sec,
                dest_path=dest_path,
            )
            print(" done.")
            print(f"[saved] {dest_path.relative_to(ROOT_DIR)}")
            continue
        url = f"{API_BASE}/models/{urllib.parse.quote(args.model, safe='')}:predictLongRunning"
        params = {
            "sampleCount": 1,
            "aspectRatio": aspect_ratio,
            "resolution": args.resolution,
            "durationSeconds": duration_sec,
        }
        if pkg.get("negative_prompt"):
            params["negativePrompt"] = pkg["negative_prompt"]

        op = http_json(url, api_key, {"instances": [{"prompt": prompt}], "parameters": params})
        op_name = op.get("name")
        if not op_name:
            raise RuntimeError(f"Unexpected response (missing operation name): {op}")

        deadline = time.time() + 600
        result = None
        while time.time() < deadline:
            time.sleep(10)
            poll = http_json(f"{API_BASE}/{op_name}", api_key)
            if poll.get("done"):
                if poll.get("error"):
                    raise RuntimeError(f"Operation failed: {poll['error']}")
                result = poll
                break
            print(".", end="", flush=True)
        else:
            raise TimeoutError(f"Timed out waiting for {op_name}")

        print(" done.")
        gen_resp = result.get("response", {}).get("generateVideoResponse", {})
        if gen_resp.get("raiMediaFilteredCount", 0) > 0:
            raise RuntimeError(f"Shot {shot_id} filtered by RAI safety: {gen_resp.get('raiMediaFilteredReasons')}")

        samples = gen_resp.get("generatedSamples", [])
        video_uri = samples[0].get("video", {}).get("uri") if samples else None
        if not video_uri:
            raise RuntimeError(f"No video URI returned for {shot_id}: {result.get('response')}")

        download_file(video_uri, api_key, dest_path)
        print(f"[saved] {dest_path.relative_to(ROOT_DIR)}")


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        print(f"\nError: {exc}", file=sys.stderr)
        sys.exit(1)
