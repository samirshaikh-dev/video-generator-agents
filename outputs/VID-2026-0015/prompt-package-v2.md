# VID-2026-0015 — QA-Checked Prompt Package (`v2` — Natural Hinglish Dialogue & Lip-Sync)

> **Deliverable Status:** `prompt_package` (`v2` revision fixing missing/English lip-sync in `v1` clips and removing unnecessary background music from conversation beats. Regenerate `shot1.mp4`–`shot4.mp4` in Google Flow using the prompts below, then re-render in `remotion-project/`.)  
> **QA Verdict:** `pass_with_notes` (Exact Hinglish dialogue, turn-taking, silent-listener cues, consistent voice profiles, and minimal-music rules added; `logo pending` and `Clip B` capture still apply.)

---

## 1. What Changed from `v1` to `v2`
- **Embedded Exact Hinglish Dialogue in AI Prompts:** `v1` omitted spoken lines inside the shot prompts, causing Google Flow to improvise English dialogue (`shot2.mp4`–`shot4.mp4`). `v2` embeds exact Hinglish lines with speaker attribution.
- **Explicit Turn-Taking & Silent Listening:** Each prompt instructs the non-speaking character to keep their mouth closed, maintain eye contact, and react naturally with nods/expressions.
- **Consistent Voice Profiles:** Locked voice pitch, tone, and Hindi/Hinglish accent per character across all shots.
- **No Unnecessary Background Music:** Removed continuous music over dialogue; prompts specify natural room ambience only.

---

## 2. Locked Character, Wardrobe & Voice Profiles

- **Priya (28, Adult Lead):** Indian woman, warm medium skin tone, dark shoulder-length hair half-up, **casual sage-green cotton kurti**.  
  *Voice Profile:* Warm, natural mid-pitched young Indian female voice, conversational Hindi/Hinglish accent.
- **Neha (27, Adult Peer):** Indian woman, warm wheatish skin tone, dark wavy hair down, **casual medium-wash denim shirt over white crew-neck tee**.  
  *Voice Profile:* Bright, friendly, slightly higher-pitched Indian female voice, reassuring conversational Hindi/Hinglish accent.
- **Meera (38, Adult Shopkeeper):** Indian woman, warm medium skin tone, hair neatly pinned back, **natural linen apron over cream cotton kurta**.  
  *Voice Profile:* Calm, warm, welcoming mature Indian female voice, polite Hindi/Hinglish accent.

---

## 3. Copy-Paste AI Video Prompts (Google Flow — `9:16` Portrait)

> **Important:** Generate `Shot 1`–`Shot 4` in Google Flow using **Ingredients to Video** / **Frames to Video** with reference images of Priya, Neha, and Meera. Do **not** generate Beat 4 (`clip_b.mp4`) or Beat 6 (End-Card) in Flow.

### Shot 1 (`0.0s – 3.0s`, `3.0s`) — Kitchen Problem Hook
```text
1. SHOT CONTEXT: 3-second 9:16 vertical photorealistic live-action video in a bright modern Indian apartment kitchen beside a coffee maker, featuring Priya (Indian adult woman, 28, sage-green cotton kurti, hair half-up).
2. DIALOGUE & LIP-SYNC: Priya looks down at the broken ceramic mug handle inside the crushed brown cardboard courier box and speaks in dismay with clear lip-sync in natural Hinglish (warm mid-pitched Indian female voice): "Parcel toota hai, andar sab choor!"
3. ACTION & CAMERA: Static eye-level medium close-up with a smooth 5% push-in as her eyebrows furrow and she tilts the torn box slightly.
4. AUDIO: Clear spoken Hinglish dialogue with subtle natural kitchen room ambience and a soft cardboard/ceramic rattle. NO background music.
5. CONTINUITY: Keep Priya's face, sage-green cotton kurti, modern kitchen counter, coffee maker, and crushed box consistent.
6. EXCLUSIONS: No readable text, no stickers with words, no logos, no corner watermarks or sparkles, no English dialogue.
```

### Shot 2 (`3.0s – 10.0s`, `7.0s`) — Peer Recommendation & Doubt (Two-Person Turn-Taking)
```text
1. SHOT CONTEXT: 7-second 9:16 vertical photorealistic live-action medium two-shot at the same modern Indian kitchen counter with the coffee maker and crushed box, featuring Neha (27, denim shirt over white tee, dark wavy hair) on the left and Priya (28, sage-green kurti) on the right.
2. DIALOGUE & TURN-TAKING:
   - (0s–3.5s) Neha glances sympathetically at the broken mug, holds up her smartphone (screen facing away from camera), and speaks warmly in Hinglish (bright friendly Indian female voice): "Toota mug? meelTe download kar le!" While Neha speaks, Priya listens naturally with her mouth completely closed, blinking and looking skeptical.
   - (3.5s–7.0s) Neha closes her mouth and listens attentively with an encouraging nod while Priya shakes her head slightly and replies in Hinglish (same warm mid-pitched Indian female voice from Shot 1): "Par photo dekh ke kaise bharosa karun?"
3. CAMERA: Steady medium two-shot at counter height, crisp focus on both faces so lip-sync and reactions read clearly.
4. AUDIO: Clear conversational Hinglish dialogue with natural room ambience only. NO background music.
5. CONTINUITY: Exact same kitchen counter, coffee maker, crushed box, Priya in sage-green kurti, and Neha in denim shirt over white tee; phone screen stays hidden from camera.
6. EXCLUSIONS: No simultaneous talking, no random mouth movement while listening, no readable text, no visible phone UI, no logos, no watermarks or sparkles.
```

### Shot 3 (`10.0s – 17.0s`, `7.0s`) — Nearby Solution (Two-Person Turn-Taking)
```text
1. SHOT CONTEXT: 7-second 9:16 vertical photorealistic live-action medium shot at the same kitchen counter near a sunny window overlooking a neighborhood street, featuring Neha (27, denim shirt over white tee) and Priya (28, sage-green kurti).
2. DIALOGUE & TURN-TAKING:
   - (0s–5.5s) Neha leans forward warmly, gestures toward the sunny window overlooking the neighborhood street, and speaks clearly in Hinglish (same bright friendly Indian female voice from Shot 2): "meelTe pe paas ki dukaan ka offer aur address dekh, jaake le!"
   - (0s–7.0s) While Neha speaks, Priya keeps her mouth closed, listens attentively, nods in realization, and picks up her smartphone from the counter (screen facing completely away from camera) with a relieved expression.
3. CAMERA: Smooth slow arc framing Neha's warm gesture and Priya's attentive reaction.
4. AUDIO: Clear spoken Hinglish dialogue with subtle natural room ambience. NO background music.
5. CONTINUITY: Exact same kitchen counter, sunny window, crushed box on counter, Priya in sage-green kurti, and Neha in denim shirt over white tee.
6. EXCLUSIONS: No simultaneous talking, no English dialogue, no readable text, no visible phone UI, no logos, no watermarks or sparkles.
```

### Shot 4 (`25.0s – 34.0s`, `9.0s`) — In-Person Shop Discovery & Counter Exchange
```text
1. SHOT CONTEXT: 9-second 9:16 vertical photorealistic live-action medium tracking shot inside a warmly lit neighborhood ceramic and pottery shop with wooden shelves of pastel glazed mugs, featuring Priya (28, sage-green kurti) and shopkeeper Meera (38, natural linen apron over cream kurta behind the wooden counter).
2. DIALOGUE & TURN-TAKING:
   - (0s–2.5s) Priya walks to the wooden shelf, gently picks up a pastel glazed ceramic mug, and runs her fingers over the smooth rim.
   - (2.5s–6.5s) Priya turns toward the counter, smiles warmly, and speaks in Hinglish (same warm mid-pitched Indian female voice from Shots 1–2): "Meera ji, meelTe pe yeh mug offer dekha—yehi chahiye tha!" Meanwhile Meera listens warmly with her mouth closed, nodding with a welcoming smile.
   - (6.5s–9.0s) Priya closes her mouth and smiles happily as Meera leans slightly forward behind the counter and replies warmly in Hindi/Hinglish (calm welcoming mature Indian female voice): "Khud dekh kar lijiye!"
3. CAMERA: Smooth lateral tracking shot from the wooden shelf to the counter eye-line exchange.
4. AUDIO: Clear Hinglish dialogue with subtle boutique ambience and a soft ceramic mug tap. NO background music.
5. CONTINUITY: Exact same Priya in sage-green kurti from Shots 1–3, paired with Meera in linen apron over cream kurta.
6. EXCLUSIONS: No simultaneous talking, no English dialogue, no AI signboard text, no price tags, no logos, no watermarks or sparkles.
```

---

## 4. Non-AI Beats & Remotion Post-Production (`remotion-project/`)

1. **Unmute AI Character Clips (`shot1.mp4`–`shot4.mp4`):** Do **not** mute the regenerated Hinglish clips—keep their spoken dialogue and room ambience active.
2. **Beat 4 (`17.0s – 25.0s`, `8.0s`) — Real App Recording + Spoken VO:**
   - Composite `public/clips/clip_b.mp4` (`1s` thumb tap → `~3s` hold on `Meera Mitti Ghar` offer).
   - Add Priya's spoken VO (`public/audio/vo_beat4_priya.wav`) matching her voice profile: *"Meera Mitti Ghar... pehle haath mein dekh ke loongi!"*
3. **Beat 6 (`34.0s – 40.0s`, `6.0s`) — Branded End-Card + Spoken VO:**
   - Render deterministic `#743BAA` / `#FEA711` end-card (`EndCard.tsx`).
   - Add clear closing VO (`public/audio/vo_beat6_cta.wav`): *"Download the meelTe app. Now available on Play Store and App Store."*
4. **Minimal Audio Mix (No Constant Music):**
   - **Remove** continuous `music_guitar_bed.wav` from conversation scenes (`0–34s`).
   - Keep only subtle, motivated SFX (`sfx_thud_rattle.wav`, `sfx_ui_tap.wav`, `sfx_doorbell_ting.wav`, `sfx_ceramic_tap.wav`, `sfx_sting.wav`) mixed cleanly below dialogue.
