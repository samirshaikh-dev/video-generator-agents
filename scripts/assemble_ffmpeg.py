#!/usr/bin/env python3
"""
Assemble Veo clips, optional real app recording (clip_b.mp4), Gemini TTS voiceover (.wav),
and Gemini 9:16 safe-area captions (.ass) into a final 1080x1920 MP4 using FFmpeg.

Usage:
  python scripts/assemble_ffmpeg.py
  python scripts/assemble_ffmpeg.py --package outputs/VID-2026-0015/prompt-package-v1.json
"""

import argparse
import json
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
DEFAULT_PACKAGE = ROOT_DIR / "outputs" / "VID-2026-0015" / "prompt-package-v1.json"


def find_ffmpeg() -> str:
    candidates = [
        shutil.which("ffmpeg"),
        str(Path(os.environ.get("LOCALAPPDATA", "")) / "Microsoft" / "WinGet" / "Links" / "ffmpeg.exe"),
        r"C:\ffmpeg\bin\ffmpeg.exe",
    ]
    for bin_path in candidates:
        if not bin_path:
            continue
        try:
            subprocess.run([bin_path, "-version"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)
            return bin_path
        except (OSError, subprocess.CalledProcessError):
            continue
    raise RuntimeError("ffmpeg executable not found on PATH or standard Windows install locations.")


def escape_ass_path(p: Path) -> str:
    s = str(p).replace("\\", "/")
    return re.sub(r"^([A-Za-z]):", r"\1\\:", s)


def main() -> None:
    parser = argparse.ArgumentParser(description="Assemble Veo clips, Gemini audio, and captions with FFmpeg.")
    parser.add_argument("--package", type=Path, default=DEFAULT_PACKAGE, help="Prompt package JSON path")
    parser.add_argument("--out", type=Path, default=None, help="Output MP4 path")
    args = parser.parse_args()

    pkg_path = args.package.resolve()
    if not pkg_path.exists():
        print(f"Prompt package not found: {pkg_path}", file=sys.stderr)
        sys.exit(1)

    ffmpeg = find_ffmpeg()
    pkg = json.loads(pkg_path.read_text(encoding="utf-8"))
    req_id = pkg.get("request_id", "default")
    base_dir = ROOT_DIR / "outputs" / req_id
    clips_dir = base_dir / "clips"
    audio_dir = base_dir / "audio"
    ass_path = base_dir / "captions" / "captions.ass"
    out_file = args.out or (base_dir / f"{req_id}_gemini_final.mp4")

    shots = pkg.get("shot_plan", [])
    if not shots:
        print("No shot_plan found in prompt package.", file=sys.stderr)
        sys.exit(1)

    missing_clips = []
    for shot in shots:
        if shot.get("renderer") == "model":
            shot_id = shot["id"]
            m = re.match(r"^s(\d+)$", shot_id, re.IGNORECASE)
            clip_name = f"shot{m.group(1)}.mp4" if m else f"{shot_id}.mp4"
            clip_path = clips_dir / clip_name
            if not clip_path.exists():
                missing_clips.append(str(clip_path.relative_to(ROOT_DIR)))
    if missing_clips:
        raise FileNotFoundError(
            "Missing required model video clip(s):\n  - "
            + "\n  - ".join(missing_clips)
            + "\nGenerate them via generate_veo_shots.py (billed API tier) or place externally generated clips in outputs/<request_id>/clips/."
        )

    # Adapt resolution & fps dynamically from outputs/reference_profile.json if available
    target_w, target_h, target_fps = 1080, 1920, 30
    ref_profile_path = ROOT_DIR / "outputs" / "reference_profile.json"
    if ref_profile_path.exists():
        ref_tech = json.loads(ref_profile_path.read_text(encoding="utf-8")).get("technical", {})
        if ref_tech.get("width") and ref_tech.get("height"):
            target_w = int(ref_tech["width"])
            target_h = int(ref_tech["height"])
        if ref_tech.get("fps"):
            target_fps = round(float(ref_tech["fps"]))

    temp_dir = base_dir / ".tmp_ffmpeg"
    temp_dir.mkdir(parents=True, exist_ok=True)
    segment_files: list[Path] = []

    for shot in shots:
        shot_id = shot["id"]
        dur = float(shot.get("duration") or (float(shot["end"]) - float(shot["start"])))
        seg_out = temp_dir / f"seg_{shot_id}.mp4"
        renderer = shot.get("renderer")

        if renderer == "model":
            m = re.match(r"^s(\d+)$", shot_id, re.IGNORECASE)
            clip_name = f"shot{m.group(1)}.mp4" if m else f"{shot_id}.mp4"
            clip_path = clips_dir / clip_name
            if not clip_path.exists():
                raise FileNotFoundError(f"Missing Veo clip: {clip_path}. Run generate_veo_shots.py first.")
            subprocess.run(
                [
                    ffmpeg, "-y", "-i", str(clip_path),
                    "-vf", f"scale={target_w}:{target_h}:force_original_aspect_ratio=increase,crop={target_w}:{target_h},fps={target_fps},tpad=stop_mode=clone:stop_duration={dur}",
                    "-t", str(dur), "-c:v", "libx264", "-pix_fmt", "yuv420p", "-an", str(seg_out),
                ],
                check=True,
            )
        elif renderer == "real_app_recording":
            clip_b = clips_dir / "clip_b.mp4"
            if clip_b.exists():
                subprocess.run(
                    [
                        ffmpeg, "-y", "-i", str(clip_b),
                        "-vf", f"scale={target_w}:{target_h}:force_original_aspect_ratio=increase,crop={target_w}:{target_h},fps={target_fps},tpad=stop_mode=clone:stop_duration={dur}",
                        "-t", str(dur), "-c:v", "libx264", "-pix_fmt", "yuv420p", "-an", str(seg_out),
                    ],
                    check=True,
                )
            else:
                subprocess.run(
                    [
                        ffmpeg, "-y", "-f", "lavfi", "-i", f"color=c=#1F1230:s={target_w}x{target_h}:r={target_fps}:d={dur}",
                        "-vf", "drawtext=text='meelTe App Recording (clip_b.mp4)':fontcolor=white:fontsize=44:x=(w-text_w)/2:y=(h-text_h)/2",
                        "-c:v", "libx264", "-pix_fmt", "yuv420p", str(seg_out),
                    ],
                    check=True,
                )
        else:
            subprocess.run(
                [
                    ffmpeg, "-y", "-f", "lavfi", "-i", f"color=c=#743BAA:s={target_w}x{target_h}:r={target_fps}:d={dur}",
                    "-vf", (
                        "drawtext=text='Download meelTe':fontcolor=#FFFFFF:fontsize=72:x=(w-text_w)/2:y=(h-text_h)/2-60,"
                        "drawtext=text='Google Play  |  App Store':fontcolor=#FEA711:fontsize=40:x=(w-text_w)/2:y=(h-text_h)/2+40"
                    ),
                    "-c:v", "libx264", "-pix_fmt", "yuv420p", str(seg_out),
                ],
                check=True,
            )
        segment_files.append(seg_out)

    concat_list = temp_dir / "concat.txt"
    concat_list.write_text(
        "\n".join(f"file '{str(f).replace(chr(92), '/')}'" for f in segment_files),
        encoding="utf-8",
    )

    silent_video = temp_dir / "video_stitched.mp4"
    subprocess.run([ffmpeg, "-y", "-f", "concat", "-safe", "0", "-i", str(concat_list), "-c", "copy", str(silent_video)], check=True)

    captioned_video = temp_dir / "video_captioned.mp4"
    if ass_path.exists():
        subprocess.run(
            [
                ffmpeg, "-y", "-i", str(silent_video),
                "-vf", f"ass='{escape_ass_path(ass_path)}'",
                "-c:v", "libx264", "-pix_fmt", "yuv420p", str(captioned_video),
            ],
            check=True,
        )
    else:
        shutil.copyfile(silent_video, captioned_video)

    manifest_path = audio_dir / "voiceover_manifest.json"
    if manifest_path.exists():
        manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
        existing = [b for b in manifest if (audio_dir / b["file"]).exists()]
        if existing:
            inputs = ["-y", "-i", str(captioned_video)]
            filter_parts = []
            mix_labels = []
            for idx, beat in enumerate(existing):
                inputs.extend(["-i", str(audio_dir / beat["file"])])
                delay_ms = max(0, round(float(beat["start"]) * 1000))
                label = f"a{idx}"
                filter_parts.append(f"[{idx + 1}:a]adelay={delay_ms}|{delay_ms}[{label}]")
                mix_labels.append(f"[{label}]")
            filter_complex = f"{';'.join(filter_parts)};{''.join(mix_labels)}amix=inputs={len(existing)}:normalize=0[aout]"
            subprocess.run(
                [
                    ffmpeg, *inputs, "-filter_complex", filter_complex,
                    "-map", "0:v", "-map", "[aout]",
                    "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", str(out_file),
                ],
                check=True,
            )
            shutil.rmtree(temp_dir, ignore_errors=True)
            print(f"\n[done] Final assembled video: {out_file.relative_to(ROOT_DIR)}")
            return

    shutil.copyfile(captioned_video, out_file)
    shutil.rmtree(temp_dir, ignore_errors=True)
    print(f"\n[done] Final assembled video (no TTS audio found): {out_file.relative_to(ROOT_DIR)}")


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        print(f"\nError: {exc}", file=sys.stderr)
        sys.exit(1)
