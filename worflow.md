# meelTe Hybrid Video Production Workflow (`worflow.md`)

Use this 3-step hybrid workflow to turn a script (such as [`script.md`](script.md)) into a finished `9:16` (`1080×1920`) MP4 video like [`WhatsApp Video 2026-12-09 at 1.07.14 PM.mp4`](WhatsApp%20Video%202026-12-09%20at%201.07.14%20PM.mp4)—without garbled AI phone text or corner watermarks.

> **Why Hybrid?** No external AI video API (Veo, Kling, Sora, Runway) is connected in this workspace, so character video clips are generated externally while phone UI, `9:16` safe-area captions, audio ducking, and the `meelTe` end-card are assembled deterministically in [`remotion-project/`](remotion-project/).

---

## Step 1: Share Script & Generate QA-Checked Prompt Package

1. Share your script (e.g., `script.md`) or campaign brief and specify `photorealistic-character-ai` mode (using **adult characters** by default, as in `script.md`, unless another cast is requested).
2. The pipeline ([`pipeline.md`](pipeline.md), Section 5B) normalizes the `VideoBrief`, records the explicit `illustration.override_rule`, and outputs a QA-checked, time-coded prompt package under `outputs/<request_id>/`:
   - **Locked Continuity:** Consistent character appearance, wardrobe, accessories, and shop/home setting across every shot.
   - **Per-Shot AI Prompts:** Formatted for external video generators with negative constraints (`no AI text`, `no logos`, `no corner watermarks or sparkles`).
   - **Audio & Turn-Taking Plan:** Exact spoken Hindi/Hinglish dialogue lines embedded in each AI shot prompt (`130–145 WPM`), explicit silent-listener reaction cues, consistent per-character voice profiles, `9:16` safe-area caption timestamps (`Y: 1200–1360px`), and minimal/no background music during conversation beats.

Eg : "Use @script.md in photorealistic-character-ai mode with adult characters. Generate the QA-checked prompt package for Google Veo / Kling /Runway/ Sora in 9:16 aspect ratio"

---

## Step 2: Generate Raw Character Clips Externally (Google Flow / Veo / Kling)

1. **Project Setup (Google Flow):**
   - Create a new project in **Google Flow** and set the aspect ratio to **Portrait (`9:16`)**.
   - **Only generate character shots** (`Shot 1`–`Shot 4`). Do **not** generate app screen recordings (e.g., `Clip B`) or the `meelTe` end-card in Flow—those are composited deterministically in Step 3.
2. **Lock Faces & Wardrobes First (Recommended):**
   - Generate `9:16` reference images for each character/setting from Section 2 of your prompt package (e.g., `outputs/<request_id>/prompt-package-v1.md`).
   - Switch to **Ingredients to Video** (or **Frames to Video**) and attach the matching character/setting images when generating each shot so faces, wardrobes, and room details stay consistent across cuts.
3. **Generate Each Shot (`Shot 1` → `Shot 4`):**
   - Copy-paste each shot block from Section 3 of your prompt package into Flow's prompt box (the `6. EXCLUSIONS:` line at the end acts as your inline negative prompt).
   - For consecutive shots in the same room (e.g., `Shot 2` → `Shot 3`), use the **last frame of the previous shot** as the **Start Frame** in Scene Builder for seamless lighting and position continuity.
   - If a beat is shorter than Flow's minimum (`5s`), generate `5s` and trim it in Remotion; if a beat is longer (`7s–9s`), use **Extend** in Scene Builder or pace it in Remotion.
   - *Audio tip:* If Flow's native Hinglish speech drifts or sounds unnatural, keep the video clip and mute its raw audio in Remotion (Step 3 will mix clean voiceover, SFX, and `-12dB` ducked music).
4. **Save Clips for Remotion:**
   Download the generated `.mp4` clips—along with any real `meelTe` app screen recording (`clip_b.mp4`)—into `remotion-project/public/clips/`:
   ```text
   remotion-project/public/clips/
   ├── shot1.mp4
   ├── shot2.mp4
   ├── shot3.mp4
   ├── shot4.mp4
   └── clip_b.mp4   (real meelTe app screen recording)
   ```

---

## Step 3: Assemble, Caption, Mix & Export Final MP4 in `remotion-project/`

Once raw clips are in `remotion-project/public/clips/`, use Remotion ([`remotion-project/`](remotion-project/)) to produce the final `1080×1920` MP4:

1. **Sequence Beats:** Cut and align AI character clips and real app screen recordings to exact shot timings.
2. **Overlay Safe-Area Captions:** Render crisp animated captions inside the `9:16` safe zone (`Y: 1200–1360px`) for muted autoplay.
3. **Mix Audio & SFX:** Layer background music (ducked `-10dB` to `-14dB` under speech) and motivated UI/doorbell SFX.
4. **Append Branded End-Card:** Render a deterministic `#743BAA` purple / `#FEA711` orange `meelTe` end-card with the official `meelTe` logo (or `logo pending` zone), `"Download meelTe"` headline, and Google Play + App Store badges.
5. **Render MP4:** Export the final `1080×1920` video via `npx remotion render`.

### Example Prompt (Copy-Paste After Clips Are Added)

> *"All clips are ready in `remotion-project/public/clips/` (`shot1.mp4`, `shot2.mp4`, `shot3.mp4`, `shot4.mp4`, and `clip_b.mp4`). Using `@script.md` and `@outputs/VID-2026-0015/prompt-package-v1.md`, build the `1080×1920` (30 fps, 40s) Remotion composition in `remotion-project/`, mute raw AI clip audio if needed and mix clean Hinglish voiceover + SFX + `-12dB` ducked guitar music, add `9:16` safe-area animated captions (`Y: 1200–1360px`) and the `"Thodi der baad..."` / `"Meera Mitti Ghar"` overlays, append the `#743BAA` purple / `#FEA711` orange `meelTe` end-card (`34–40s`) with Play Store & App Store badges, and render the final MP4 to `outputs/VID-2026-0015/VID-2026-0015_final.mp4`."*

**Optional additions:**
- **Custom audio:** *"...use my voiceover `remotion-project/public/audio/vo.mp3` and music `remotion-project/public/audio/bgm.mp3`."*
- **Supplied logo:** *"...use `brand/assets/logo/<file>` on the end-card instead of `logo pending`."*
- **Preview first:** *"...open Remotion Studio (`npx remotion studio`) to preview before rendering."*
