# meelTe Hybrid Video Production Workflow (`worflow.md`)

Use this 3-step hybrid workflow to turn a script (such as [`script.md`](script.md)) into a finished `9:16` (`1080×1920`) MP4 video like [`WhatsApp Video 2026-12-09 at 1.07.14 PM.mp4`](WhatsApp%20Video%202026-12-09%20at%201.07.14%20PM.mp4)—without garbled AI phone text or corner watermarks.

> **Why Hybrid?** No external AI video API (Veo, Kling, Sora, Runway) is connected in this workspace, so character video clips are generated externally while phone UI, `9:16` safe-area captions, audio ducking, and the `meelTe` end-card are assembled deterministically in [`remotion-project/`](remotion-project/).

---

## Step 1: Share Script & Generate QA-Checked Prompt Package

1. Share your script (e.g., `script.md`) or campaign brief and specify `photorealistic-character-ai` mode (using **adult characters** by default, as in `script.md`, unless another cast is requested).
2. The pipeline ([`pipeline.md`](pipeline.md), Section 5B) normalizes the `VideoBrief`, records the explicit `illustration.override_rule`, and outputs a QA-checked, time-coded prompt package under `outputs/<request_id>/`:
   - **Locked Continuity:** Consistent character appearance, wardrobe, accessories, and shop/home setting across every shot.
   - **Per-Shot AI Prompts:** Formatted for external video generators with negative constraints (`no AI text`, `no logos`, `no corner watermarks or sparkles`).
   - **Audio & Caption Plan:** Exact Hindi/Hinglish dialogue timings (`130–145 WPM`), SFX cues, and `9:16` safe-area caption timestamps (`Y: 1200–1360px`).

Eg : "Use @script.md in photorealistic-character-ai mode with adult characters. Generate the QA-checked prompt package for Google Veo / Kling /Runway/ Sora in 9:16 aspect ratio"

---

## Step 2: Generate Raw Character Clips Externally

1. Run each shot prompt in your external AI video generator (**Google Veo / Flow**, **Kling**, **Runway**, or **Sora**).
   - *Tip for tighter continuity:* Generate `9:16` reference keyframes first and use **image-to-video** so faces, kurtas, and shop shelves stay identical across cuts.
2. Save the downloaded raw `.mp4` clips—along with any real `meelTe` app screen recording (such as `Clip B` in `script.md`)—into:
   ```text
   remotion-project/public/clips/
   ```

---

## Step 3: Assemble, Caption, Mix & Export Final MP4 in `remotion-project/`

Once raw clips are in `remotion-project/public/clips/`, use Remotion ([`remotion-project/`](remotion-project/)) to produce the final `1080×1920` MP4:

1. **Sequence Beats:** Cut and align AI character clips and real app screen recordings to exact shot timings.
2. **Overlay Safe-Area Captions:** Render crisp animated captions inside the `9:16` safe zone (`Y: 1200–1360px`) for muted autoplay.
3. **Mix Audio & SFX:** Layer background music (ducked `-10dB` to `-14dB` under speech) and motivated UI/doorbell SFX.
4. **Append Branded End-Card:** Render a deterministic `#743BAA` purple / `#FEA711` orange `meelTe` end-card with the official `meelTe` logo (or `logo pending` zone), `"Download meelTe"` headline, and Google Play + App Store badges.
5. **Render MP4:** Export the final `1080×1920` video via `npx remotion render`.
