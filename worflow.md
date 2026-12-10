# meelTe Google Gemini Video Production Workflow (`worflow.md`)

Use this 3-step workflow to turn a script (such as [`script.md`](script.md)) into `9:16` (`1080×1920`) video shots, synchronized voiceover/SFX, and safe-area captions using **Google Gemini & Veo only**.

---

## Step 1: Share Script & Generate QA-Checked Prompt Package

1. Share your script (e.g., `script.md`) or campaign brief and specify `photorealistic-character-ai` mode (using **adult characters** by default, as in `script.md`, unless another cast is requested).
2. The pipeline ([`pipeline.md`](pipeline.md), Section 5B) normalizes the `VideoBrief`, records the explicit `illustration.override_rule`, and outputs a QA-checked, time-coded prompt package under `outputs/<request_id>/` (for example `outputs/VID-2026-0015/prompt-package-v1.json`).

---

## Step 2: Generate Character Shots & Native Audio via Gemini Veo

1. Copy `.env.example` to `.env` and set your `GEMINI_API_KEY` (paid/billed Gemini API tier with Veo access).
2. Preview the shot prompts without calling the API:
   ```powershell
   python scripts/generate_veo_shots.py --dry-run
   ```
3. Generate `shot1.mp4`–`shot4.mp4` (with synchronized Hinglish dialogue & natural room foley) into `outputs/<request_id>/clips/`:
   ```powershell
   python scripts/generate_veo_shots.py --package outputs/VID-2026-0015/prompt-package-v1.json --overwrite
   ```
   *(Pass `--no-audio` if you prefer to replace the dialogue with separate Gemini TTS audio in Step 3.)*

---

## Step 3: Generate Captions & Voiceover Sound via Gemini

Use `scripts/generate_gemini_audio_captions.py` to generate:
- **Captions:** `outputs/<request_id>/captions/captions.srt` and `9:16` safe-area styled `captions.ass` (`Y: 1200–1360px`, meelTe `#FEA711` / `#FFFFFF` palette) via `gemini-3.5-flash-lite`.
- **Voiceover Audio:** Per-beat `.wav` files (`beat_1.wav`, ...) via `gemini-2.5-flash-preview-tts` (pronouncing `meelTe` phonetically as `"Milday"`).

```powershell
# Preview locally without API calls:
python scripts/generate_gemini_audio_captions.py --dry-run

# Generate live captions + TTS voiceover audio with Gemini:
python scripts/generate_gemini_audio_captions.py --package outputs/VID-2026-0015/prompt-package-v1.json --overwrite
```

## Step 4: Assemble Final `1080×1920` MP4 with FFmpeg

Once `clips/shot1.mp4`–`shot4.mp4` (and optional `clips/clip_b.mp4`), `audio/beat_*.wav`, and `captions/captions.ass` are generated, stitch and burn in captions locally with FFmpeg:

```powershell
python scripts/assemble_ffmpeg.py --package outputs/VID-2026-0015/prompt-package-v1.json
```

This outputs `outputs/<request_id>/<request_id>_gemini_final.mp4`.
