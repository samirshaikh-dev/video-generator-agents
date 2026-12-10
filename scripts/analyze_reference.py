#!/usr/bin/env python3
"""
Dynamically discover the active reference video inside reference/ and extract
its technical + stylistic profile (pacing, shot composition, transitions,
color grading, typography, and audio style) without copying its content.

Usage:
  python scripts/analyze_reference.py
  python scripts/analyze_reference.py --out outputs/reference_profile.json
  python scripts/analyze_reference.py --gemini   # also run Gemini multimodal style analysis
"""

import argparse
import base64
import json
import math
import os
import shutil
import subprocess
import sys
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
REFERENCE_DIR = ROOT_DIR / "reference"
DEFAULT_OUT = ROOT_DIR / "outputs" / "reference_profile.json"
VIDEO_EXTS = {".mp4", ".mov", ".webm", ".mkv", ".avi", ".m4v"}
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


def find_reference_video(ref_dir: Path) -> Path:
    if not ref_dir.exists():
        raise FileNotFoundError(f"Reference folder not found: {ref_dir}")
    videos = [p for p in ref_dir.iterdir() if p.is_file() and p.suffix.lower() in VIDEO_EXTS]
    if not videos:
        raise FileNotFoundError(f"No video files found in {ref_dir}")
    videos.sort(key=lambda p: p.stat().st_mtime, reverse=True)
    return videos[0]


def find_ffprobe() -> str | None:
    candidates = [
        shutil.which("ffprobe"),
        str(Path(os.environ.get("LOCALAPPDATA", "")) / "Microsoft" / "WinGet" / "Links" / "ffprobe.exe"),
        r"C:\ffmpeg\bin\ffprobe.exe",
    ]
    for bin_path in candidates:
        if not bin_path:
            continue
        try:
            subprocess.run([bin_path, "-version"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)
            return bin_path
        except (OSError, subprocess.CalledProcessError):
            continue
    return None


def probe_video_metadata(video_path: Path) -> dict:
    ffprobe = find_ffprobe()
    if not ffprobe:
        return {"ffprobe_available": False}

    res = subprocess.run(
        [
            ffprobe,
            "-v", "error",
            "-show_entries", "format=duration,size,bit_rate:stream=codec_type,codec_name,width,height,r_frame_rate",
            "-of", "json",
            str(video_path),
        ],
        capture_output=True,
        text=True,
        check=True,
    )
    data = json.loads(res.stdout)
    fmt = data.get("format", {})
    streams = data.get("streams", [])
    v_stream = next((s for s in streams if s.get("codec_type") == "video"), {})
    a_stream = next((s for s in streams if s.get("codec_type") == "audio"), None)

    width = int(v_stream.get("width", 1080))
    height = int(v_stream.get("height", 1920))
    g = math.gcd(width, height) if width and height else 1
    aspect_ratio = f"{width // g}:{height // g}"
    if abs((width / height) - (9 / 16)) < 0.03:
        aspect_ratio = "9:16"
    elif abs((width / height) - (16 / 9)) < 0.03:
        aspect_ratio = "16:9"

    fps_raw = v_stream.get("r_frame_rate", "30/1")
    if "/" in fps_raw:
        num, den = fps_raw.split("/", 1)
        fps = round(float(num) / float(den), 2) if float(den) else 30.0
    else:
        fps = round(float(fps_raw), 2)

    return {
        "ffprobe_available": True,
        "duration_seconds": round(float(fmt.get("duration", 0)), 2),
        "width": width,
        "height": height,
        "aspect_ratio": aspect_ratio,
        "fps": fps,
        "video_codec": v_stream.get("codec_name"),
        "has_audio": a_stream is not None,
        "audio_codec": a_stream.get("codec_name") if a_stream else None,
    }


def analyze_style_with_gemini(api_key: str, model: str, video_path: Path) -> dict:
    file_size = video_path.stat().st_size
    if file_size > 20 * 1024 * 1024:
        return {"skipped": f"Video is {round(file_size / (1024 * 1024), 1)}MB (>20MB inline limit); use Files API if needed."}

    url = f"{API_BASE}/models/{urllib.parse.quote(model, safe='')}:generateContent"
    b64 = base64.b64encode(video_path.read_bytes()).decode("ascii")
    prompt = (
        "Analyze this reference video strictly as a production STYLE GUIDE (do not transcribe or copy its story content). "
        "Return a JSON object with keys: "
        "pacing (shot rhythm and average cut length), "
        "shot_composition (framing, camera angles, subject placement), "
        "transitions (cut/transition style), "
        "color_grading (lighting warmth, contrast, saturation), "
        "typography (caption placement, font weight, contrast/outline style), "
        "audio_style (voiceover energy, music bed feel, SFX density)."
    )
    payload = {
        "contents": [{
            "parts": [
                {"inlineData": {"mimeType": "video/mp4", "data": b64}},
                {"text": prompt},
            ]
        }],
        "generationConfig": {"responseMimeType": "application/json", "temperature": 0.2},
    }
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json", "x-goog-api-key": api_key},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=180) as resp:
            data = json.loads(resp.read().decode("utf-8"))
        text = data.get("candidates", [{}])[0].get("content", {}).get("parts", [{}])[0].get("text", "{}")
        return json.loads(text)
    except urllib.error.HTTPError as err:
        return {"error": f"Gemini style analysis failed ({err.code}): {err.read().decode('utf-8', errors='replace')}"}


def main() -> None:
    load_dotenv(ROOT_DIR / ".env")
    parser = argparse.ArgumentParser(description="Analyze the active video in reference/ as a dynamic style guide.")
    parser.add_argument("--video", type=Path, default=None, help="Explicit video path (default: newest in reference/)")
    parser.add_argument("--out", type=Path, default=DEFAULT_OUT, help="Output JSON profile path")
    parser.add_argument("--model", default=os.environ.get("GEMINI_TEXT_MODEL", "gemini-3.5-flash-lite"))
    parser.add_argument("--gemini", action="store_true", help="Also run Gemini multimodal style analysis")
    args = parser.parse_args()

    video_path = args.video.resolve() if args.video else find_reference_video(REFERENCE_DIR)
    meta = probe_video_metadata(video_path)
    profile = {
        "reference_file": str(video_path.relative_to(ROOT_DIR)) if video_path.is_relative_to(ROOT_DIR) else str(video_path),
        "file_size_bytes": video_path.stat().st_size,
        "technical": meta,
        "style_guide": None,
    }

    if args.gemini:
        api_key = os.environ.get("GEMINI_API_KEY", "").strip()
        if not api_key:
            print("Missing GEMINI_API_KEY for --gemini analysis.", file=sys.stderr)
            sys.exit(1)
        profile["style_guide"] = analyze_style_with_gemini(api_key, args.model, video_path)

    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(json.dumps(profile, indent=2), encoding="utf-8")
    print(f"[reference] Active video: {profile['reference_file']}")
    print(f"[reference] Wrote profile: {args.out.relative_to(ROOT_DIR)}")


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        print(f"Error: {exc}", file=sys.stderr)
        sys.exit(1)
