# meelTe Gemini Video Pipeline — Commands & Status (`cmd.md`)

All scripts use **Python 3** (standard library only, zero `pip` packages) and **FFmpeg** (`C:\ffmpeg\bin\ffmpeg.exe`).

## Current Status (`outputs/VID-2026-0015/`)
- **Scripts:**
  - `scripts/generate_veo_shots.py` — Generates `shot1.mp4`–`shot4.mp4` via Gemini Veo API (`--dry-run`, `--list-models`, `--shot`, `--no-audio`, `--overwrite`)
  - `scripts/generate_gemini_audio_captions.py` — Generates timed captions (`captions.srt`, `captions.ass`) via `gemini-3.5-flash-lite` and voiceover (`beat_1.wav`–`beat_6.wav`) via `gemini-2.5-flash-preview-tts`
  - `scripts/assemble_ffmpeg.py` — Stitches Veo clips, optional `clip_b.mp4`, `.wav` voiceovers, and `9:16` safe-area `.ass` captions into `outputs/VID-2026-0015/VID-2026-0015_gemini_final.mp4`
- **Generated so far:**
  - `outputs/VID-2026-0015/captions/captions.srt` & `captions.ass`
  - `outputs/VID-2026-0015/audio/beat_1.wav` – `beat_5.wav` (`beat_6.wav` hit Free Tier 3 req/min limit)
- **Remaining:**
  - `beat_6.wav` (retry after Free Tier cooldown)
  - Veo clips `shot1.mp4`–`shot4.mp4` (`veo-3.1-generate-preview` returned `404` on the current key/tier; check `--list-models` for an enabled Veo model)

---

## Commands to Run Locally in PowerShell

0. **Analyze the active video in `reference/`** (run whenever you swap the reference video):
   ```powershell
   python scripts/analyze_reference.py --gemini
   ```

1. **Generate remaining `beat_6.wav`** (skips `beat_1.wav`–`beat_5.wav` automatically):
   ```powershell
   python scripts/generate_gemini_audio_captions.py --audio-only
   ```

2. **Check which Veo models are enabled on your `GEMINI_API_KEY`:**
   ```powershell
   python scripts/generate_veo_shots.py --list-models
   ```

3. **Preview shot prompts without calling the API:**
   ```powershell
   python scripts/generate_veo_shots.py --dry-run
   ```

4. **Generate `shot1.mp4`–`shot4.mp4`:**
   ```powershell
   python scripts/generate_veo_shots.py --model <available-veo-model> --overwrite
   ```

5. **Assemble the final `1080×1920` MP4 with FFmpeg:**
   ```powershell
   python scripts/assemble_ffmpeg.py
   ```
6. **final** 
   ```python scripts/generate_veo_shots.py --package outputs/VID-2026-0016/prompt-package-v1.json --overwrite

   python scripts/generate_gemini_audio_captions.py --package outputs/VID-2026-0016/prompt-package-v1.json --audio-only
   python scripts/assemble_ffmpeg.py --package outputs/VID-2026-0016/prompt-package-v1.json
   ```