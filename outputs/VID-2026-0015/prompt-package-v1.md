# VID-2026-0015 — QA-Checked Prompt Package (`v1`)

> **Deliverable Status:** `prompt_package` (No video was generated or rendered. External clip generation via Google Veo / Kling and Remotion assembly are required to produce the final `.mp4`.)  
> **QA Verdict:** `pass_with_notes` (All 8 prompt dimensions pass; `logo pending` until supplied asset is added, `Clip B` must be captured from live app, and Veo/Kling provider limits are marked to verify.)

---

## 1. Brief & Style Override Summary

| Field | Value |
|---|---|
| **Request ID** | `VID-2026-0015` |
| **Title** | Touch Before You Buy — `meelTe` App Promotion |
| **Duration** | `40.0s` (`3.0s + 7.0s + 7.0s + 8.0s + 9.0s + 6.0s = 40.0s`) |
| **Format** | `9:16` vertical (`1080×1920`), Instagram Reels / YouTube Shorts |
| **Visual Mode** | `photorealistic-character-ai` (`illustration.override_rule` recorded; adult cast ages 27–38) |
| **Brand Tokens** | Dominant: Orange (`#FEA711`) & Purple (`#743BAA`) in deterministic UI/end-card/captions; Logo: `logo pending` |
| **Target Providers** | Google Veo / Kling (external) + Real App Capture (`Clip B`) + Remotion (`remotion-project/`) |

---

## 2. Locked Character & Setting Sheet (Continuity Lock)

- **Priya (28, Adult Lead):** Indian woman, warm medium skin tone, dark shoulder-length hair loosely half-up, wearing a **casual sage-green cotton kurti**, holding smartphone with **screen facing away from camera**.
- **Neha (27, Adult Peer):** Indian woman, warm wheatish skin tone, dark wavy hair down, wearing a **casual medium-wash denim shirt open over a white crew-neck tee**, holding smartphone with **screen facing away from camera**.
- **Meera (38, Adult Shopkeeper):** Indian woman, warm medium skin tone, hair neatly pinned back, wearing a **neat natural linen apron over a cream cotton kurta**.
- **Setting A — Kitchen Counter (`0–17s`):** Bright modern Indian apartment kitchen, light stone countertop, coffee maker on the side, sunny window overlooking neighborhood street, crushed brown cardboard courier box with broken ceramic mug handle peeking out.
- **Setting B — Ceramic Shop (`25–34s`):** Warmly lit neighborhood ceramic & pottery shop with natural wooden display shelves holding pastel glazed ceramic mugs and a wooden checkout counter.

---

## 3. Copy-Paste AI Video Prompts (Google Veo / Kling)

> **Important:** Generate `s1`, `s2`, `s3`, and `s4` only. Do **not** generate `17–25s` (real `meelTe` app screen recording) or `34–40s` (deterministic Remotion end-card) in the AI video model.

### Negative Prompt (Apply to All AI Shots)
```text
readable text, typography, captions, subtitles, brand logo, meelTe wordmark, corner watermark, AI generator sparkle, garbled phone UI screen, visible smartphone screen text, extra limbs, extra fingers, morphing faces, character redesign, wardrobe change, cartoon, 2D vector, 3D render, clay render, anime, plastic AI skin sheen, fast cuts, handheld camera shake, lens flare, cluttered background, child actors
```

### Shot 1 (`0.0s – 3.0s`, `3.0s`) — Kitchen Problem Hook
```text
1. SHOT CONTEXT: 3-second 9:16 vertical photorealistic live-action video in a bright modern Indian apartment kitchen beside a coffee maker, featuring Priya (Indian adult woman, 28, wearing a casual sage-green cotton kurti, hair half-up). 2. ACTION: Priya holds a visibly crushed brown cardboard courier box with a torn top flap and a broken ceramic mug handle peeking out; she tilts the box slightly, looks down at the broken mug shard, and her face drops in clear dismay. 3. CAMERA: Static medium close-up at eye level with a smooth, subtle 5% push-in toward her expression. 4. STYLE LOCK: Photorealistic cinematic 4K live-action commercial look, natural warm daylight, realistic skin texture, warm orange and deep purple subtle ambient accents. 5. CONTINUITY: Keep Priya's face, sage-green cotton kurti, modern kitchen counter, coffee maker, and crushed cardboard box with broken mug handle consistent for subsequent cuts. 6. EXCLUSIONS: No readable text, no stickers with words, no logos, no watermarks, no corner sparkles, no fast cuts.
```

### Shot 2 (`3.0s – 10.0s`, `7.0s`) — Peer Recommendation & Doubt
```text
1. SHOT CONTEXT: 7-second 9:16 vertical photorealistic live-action two-shot at the same bright modern Indian apartment kitchen counter with the coffee maker, featuring Priya (28, sage-green cotton kurti) on the right and Neha (Indian adult woman, 27, casual medium-wash denim shirt over a white tee, dark wavy hair) on the left. 2. ACTION: Priya sets the crushed brown courier box with the broken ceramic mug handle onto the counter; Neha glances sympathetically at the broken mug handle, raises her smartphone with the screen facing completely away from the camera while speaking encouragingly, and Priya shakes her head doubtfully. 3. CAMERA: Steady medium two-shot at counter height, crisp natural focus on both characters. 4. STYLE LOCK: Photorealistic cinematic 4K live-action commercial look, natural warm daylight, realistic skin texture, warm orange and deep purple subtle ambient accents. 5. CONTINUITY: Exact same kitchen counter, coffee maker, crushed box with broken mug handle, Priya in sage-green kurti, and Neha in denim shirt over white tee; phone screen stays hidden from camera. 6. EXCLUSIONS: No readable text, no visible phone screen UI, no logos, no watermarks, no corner sparkles, no extra limbs.
```

### Shot 3 (`10.0s – 17.0s`, `7.0s`) — Nearby Solution
```text
1. SHOT CONTEXT: 7-second 9:16 vertical photorealistic live-action medium shot at the same modern Indian apartment kitchen counter near a sunny window overlooking a neighborhood street, featuring Neha (27, denim shirt over white tee) and Priya (28, sage-green cotton kurti). 2. ACTION: Neha leans forward warmly and gestures toward the sunny window overlooking the neighborhood street while speaking reassuringly; Priya listens attentively and picks up her smartphone from the counter with the screen facing completely away from the camera. 3. CAMERA: Gentle, smooth slow arc framing Neha's warm gesture while keeping Priya visible in the foreground-right. 4. STYLE LOCK: Photorealistic cinematic 4K live-action commercial look, natural warm daylight, realistic skin texture, warm orange and deep purple subtle ambient accents. 5. CONTINUITY: Exact same kitchen counter, sunny window, Priya in sage-green kurti, Neha in denim shirt over white tee, and crushed box resting on the counter; smartphone screens remain hidden from camera. 6. EXCLUSIONS: No readable text, no visible phone screen UI, no logos, no watermarks, no corner sparkles.
```

### Shot 4 (`25.0s – 34.0s`, `9.0s`) — In-Person Shop Discovery & Smile
```text
1. SHOT CONTEXT: 9-second 9:16 vertical photorealistic live-action medium tracking shot inside a warmly lit neighborhood ceramic and pottery shop with natural wooden shelves displaying pastel glazed ceramic mugs, featuring Priya (28, sage-green cotton kurti) and shopkeeper Meera (Indian adult woman, 38, neat linen apron over a cream kurta behind the wooden counter). 2. ACTION: Priya walks to a wooden display shelf, gently picks up a pastel glazed ceramic mug, runs her fingers smoothly over the ceramic rim to feel its quality, and turns to smile warmly at Meera behind the counter; Meera smiles back welcomingly. 3. CAMERA: Smooth lateral tracking shot following Priya from the wooden shelf to her warm eye-line exchange with Meera. 4. STYLE LOCK: Photorealistic cinematic 4K live-action commercial look, warm golden boutique lighting, realistic skin texture, warm orange and deep purple subtle ambient accents. 5. CONTINUITY: Exact same Priya in sage-green cotton kurti from Shots 1-3, paired with Meera in linen apron over cream kurta; clean wooden shop interior without clutter. 6. EXCLUSIONS: No readable shop signboard text rendered by AI, no price tags with text, no logos, no watermarks, no corner sparkles.
```

---

## 4. Provider Adaptation Notes (Claims to Verify Externally)

- **Google Veo / Flow:** Verify per-clip duration options (commonly `5s–8s`; trim/extend or split `7s–9s` beats cleanly in Remotion). Generate `9:16` reference keyframes of Priya, Neha, and Meera first and use **image-to-video** to lock faces and kurtas across cuts. Replace or mute native audio if Hinglish lip-sync drifts, and mix final dialogue in Remotion.
- **Kling:** Verify `5s` / `10s` generation lengths (generate `5s` for Shot 1 and `10s` trimmed in Remotion for Shots 2, 3, and 4) and negative prompt field support. Use Kling image-to-video / character reference to lock Priya's sage-green kurti, Neha's denim shirt, and Meera's linen apron.

---

## 5. Non-AI Beats & Remotion Post-Production (`remotion-project/`)

1. **Beat 4 (`17.0s – 25.0s`, `8.0s`):** Composite real `meelTe` app screen recording (`1s` thumb tap on `meelTe` icon → **Clip B** holding ~3s on **`Meera Mitti Ghar`** mug offer, price, and address).
2. **Overlays & Set Dressing:**
   - Small `"Fragile: Ceramic"` box label in Shot 1–3 if not present in raw clip.
   - `"Thodi der baad..."` time-jump card at `25.0s` + letter-for-letter `"Meera Mitti Ghar"` signboard in Shot 4.
   - `9:16` safe-area animated captions (`Y: 1200–1360px`) with active-word highlight in meelTe Orange (`#FEA711`).
3. **Beat 6 (`34.0s – 40.0s`, `6.0s`):** Deterministic Remotion end-card on deep purple (`#743BAA`) with warm orange (`#FEA711`) light arcs, reserved `logo pending` zone (or supplied `meelTe` logo), `"Download meelTe"`, and Google Play + App Store badges.
4. **Audio Mix:** Pronounce `meelTe` phonetically as `"Milday"`. Music bed (`3–33.8s`) ducked `-10dB` to `-14dB` under speech; SFX at `0–3s` (box thud/ceramic rattle), `27.0s` (`"ting!"` doorbell), `30.0s` (ceramic tap), `33.8–34.0s` (transition sting), cutting to **silence at `34.0s`** for the exact closing VO: *"Download the meelTe app. Now available on Play Store and App Store."*
