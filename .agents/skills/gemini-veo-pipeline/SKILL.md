---
name: gemini-veo-pipeline
description: End-to-end Google Gemini, Veo, and FFmpeg Python pipeline for meelTe videos. Use when dynamically analyzing the active reference video in reference/, generating Veo character shots, producing Gemini TTS voiceovers and 9:16 safe-area captions (.srt/.ass), or assembling the final H.264/AAC MP4 with FFmpeg.
---

# Gemini + Veo + FFmpeg Video Pipeline

Use this skill whenever running or extending the Python-based meelTe video production pipeline (`scripts/`).

## Dynamic Reference Discovery

1. Never hardcode a reference video filename. Always inspect `reference/` for the newest video file (`*.mp4`, `*.mov`, `*.webm`, `*.mkv`).
2. Run:
   ```powershell
   python scripts/analyze_reference.py --gemini
   ```
   (Omit `--gemini` for offline `ffprobe` metadata only.)
3. Read `outputs/reference_profile.json` and pass its `technical` (`width`, `height`, `aspect_ratio`, `fps`) and `style_guide` (`pacing`, `shot_composition`, `transitions`, `color_grading`, `typography`, `audio_style`) to `video-director` and `post-production-editor` as a style guide—never copy reference content.

## Stage Execution (Python 3 Standard Library)

1. **Generate Veo Character Shots (`scripts/generate_veo_shots.py`):**
   - Check enabled models: `python scripts/generate_veo_shots.py --list-models`
   - Preview prompts: `python scripts/generate_veo_shots.py --dry-run`
   - Render shots: `python scripts/generate_veo_shots.py --package outputs/<id>/prompt-package-v1.json --model <model> --overwrite`
   - Outputs `shot1.mp4`, `shot2.mp4`, ... under `outputs/<id>/clips/`.

2. **Generate Gemini Captions & TTS Voiceover (`scripts/generate_gemini_audio_captions.py`):**
   - Captions (`gemini-3.5-flash-lite`): writes `outputs/<id>/captions/captions.srt` and `captions.ass` (`9:16` safe area `Y: 1200–1360px`, `#FFFFFF` base, `#FEA711` `meelTe` highlight).
   - Voiceover (`gemini-2.5-flash-preview-tts`): writes `outputs/<id>/audio/beat_<n>.wav` (pronouncing `meelTe` as `"Milday"`) and `voiceover_manifest.json`.
   - Note: Free Tier TTS is capped at 3 requests/minute; re-run with `--audio-only` after cooldown if rate-limited (existing `.wav` files are skipped unless `--overwrite` is passed).

3. **Assemble Final MP4 (`scripts/assemble_ffmpeg.py`):**
   - Reads `outputs/reference_profile.json` if present (otherwise defaults to `1080×1920 @ 30fps`).
   - Stitches Veo clips, optional `clip_b.mp4`, branded `#743BAA`/`#FEA711` end-card, burned-in `captions.ass`, and time-aligned `.wav` audio into `outputs/<id>/<id>_gemini_final.mp4` (H.264 + AAC).

## Guardrails

- Never print, log, or commit `GEMINI_API_KEY` or `.env`.
- Never claim a video was rendered unless `assemble_ffmpeg.py` or `generate_veo_shots.py` returned a verified `.mp4` on disk.
