Run `npx skills use "https://github.com/vercel-labs/skills" --skill "find-skills"` and follow the generated skill instructions now. Read its complete output, redirecting it to a temporary file first if necessary. Resolve relative paths from the supporting-files directory it provides. 
+3 thoughts, 1 read, 2 tools
I couldn’t run the command because this session doesn’t expose a shell/execute tool (the only execution-adjacent tool available, subagent, was permission-denied), so I can’t execute npx or capture its exit code/output to a temp file.
Command requested (not executed):
npx skills use "https://github.com/vercel-labs/skills" --skill "find-skills"
What I did instead (following the instruction’s intent): I loaded the find-skills skill directly via the available skill tool. Its complete instructions are now in context (shown in the tool result above).
Result / status:
- Exit code: not available (command not run)
- Output: not available (command not run)
If you can grant shell execution (or allow a subagent with command access), I can run the exact command, redirect output to C:\Users\sufiy\AppData\Local\Temp\opencode\find-skills-output.txt, and report the full output plus exit code.
If your goal was to use the find-skills workflow now: tell me what capability/task you want a skill for (e.g., “React performance”, “PR review”, “video captions”), and I’ll follow the skill’s steps (check skills.sh leaderboard guidance, run/ propose npx skills find <query> commands, verify quality, and give install commands).
Orchestrator · Big Pickle · 47.0s · 61.8 tok/s
# Research and Build a Complete AI 3D Video Generation Workflow

I want to build a professional AI-powered 3D video generation workflow. Before starting implementation, I want you to thoroughly explore the available skills in the **Skills directory / Skills marketplace** and identify all skills that can help with 3D video production.

## 1. Discover Relevant Skills

Search the available skills for everything related to AI-powered 3D video creation, including:

- **3D Character Generation:** Creating characters, humans, animals, creatures, and other 3D models.
- **Character Design:** Character concepts, appearance, clothing, facial features, and consistent character identities.
- **3D Modeling:** Creating detailed 3D objects, environments, props, and assets.
- **Character Rigging:** Skeleton creation, skinning, and preparing characters for animation.
- **3D Animation:** Body movements, gestures, facial expressions, walking, running, and interactions.
- **Motion Capture:** Generating realistic human movements and transferring motion to 3D characters.
- **Scene Generation:** Creating 3D environments, backgrounds, landscapes, rooms, and cinematic settings.
- **AI Video Generation:** Converting prompts, images, and 3D scenes into videos.
- **Camera Animation:** Camera movements, angles, tracking shots, zooms, and cinematic compositions.
- **Lighting and Rendering:** Realistic lighting, materials, textures, shadows, and high-quality rendering.
- **Lip Sync and Voice Generation:** Synchronizing character dialogue, facial movements, and generated voices.
- **Sound Design:** Background music, sound effects, ambient audio, and dialogue.
- **Video Editing and Post-Production:** Transitions, scene composition, color grading, and final video assembly.

## 2. Explore and Evaluate Each Skill

For every relevant skill you discover:

- Explain its purpose and capabilities.
- Identify what input it requires and what output it produces.
- Explain how it fits into a 3D AI video generation pipeline.
- Identify dependencies on other skills or tools.
- Check whether it can work with other available skills.
- Identify limitations, compatibility issues, and alternative skills.
- Prioritize skills that can actually be used rather than just theoretical recommendations.

Do not assume that a skill exists. Verify its availability before recommending it.

## 3. Design an End-to-End Workflow

Design a complete workflow covering the following stages:

1. Story and script generation.
2. Character concept and 3D character generation.
3. Character consistency across multiple scenes.
4. Environment and 3D asset generation.
5. Character rigging and animation.
6. Voice generation and lip synchronization.
7. Scene composition and camera direction.
8. Lighting, materials, and rendering.
9. Video generation and scene integration.
10. Sound design and post-production.
11. Final video export.

Explain which skill should handle each stage and how the output of one stage feeds into the next.

## 4. Recommend the Best Skill Stack

Based on your research, categorize the skills into:

- Essential skills.
- Recommended supporting skills.
- Optional advanced skills.
- Alternative skills for missing capabilities.

Prioritize quality, character consistency, realistic animation, automation, and the ability to produce multiple scenes.

## 5. Final Deliverables

Provide:

1. A complete list of discovered skills with their exact names and locations.
2. A description of each skill.
3. A recommended combination of skills.
4. An end-to-end architecture and workflow.
5. A dependency map showing how the skills connect.
6. Any missing capabilities and recommended external tools.
7. A practical implementation plan, starting from character generation and ending with the final rendered video.

## Important Instructions

- First research the available skills; do not start implementing anything immediately.
- Inspect relevant skill documentation and supporting reference files.
- Do not limit the research to skills explicitly mentioning video generation. Explore related capabilities such as 3D modeling, character generation, animation, rendering, and audio.
- Prefer reusable, modular skills that can work together.
- Avoid recommending duplicate tools without explaining their differences.
- Clearly distinguish between available skills and external tools that need installation or API access.
- Focus on building a scalable, repeatable, high-quality 3D AI video production pipeline. 
+9 thoughts, 18 reads, 12 tools
Verification scope (no implementation started)
- Workspace skill directory inspected: .agents/skills/ (15 skill folders + README.md). No .opencode/skills/ directory found.
- Available/installed skills inspected (loaded via skill tool): layer-3d, meshy-3d-generation, remotion-create, remotion-render, remotion-motion-graphics, video-editing, sound-design-film, ffmpeg-captions-subtitles, caption-animation, video-prompt-engineering, video-quality-review, marketing-creative-strategy, find-skills.
- Marketplace command requested earlier: npx skills use "https://github.com/vercel-labs/skills" --skill "find-skills" was not executed (this session has no shell/execute tool; subagent execution was permission-denied). Exit code/output unavailable. The find-skills skill instructions were loaded directly instead.
- Not assumed: I only mark skills as available when they appear in the available skill list and/or exist in .agents/skills/. meshy-3d-generation mentions meshy-3d-printing — not available/verified. No dedicated mocap, lip-sync, 3D renderer (Blender/Unreal), or AI text-to-video provider API skill was found.
1) Discovered relevant skills (exact names + locations)
#	Skill (exact name)	Location (verified)	Relevance to 3D video
S1	layer-3d	C:\Users\sufiy\.agents\skills\layer-3d\SKILL.md (installed/available skill)	Core 3D: text/image-to-3D, remesh, retexture, rig, animate
S2	meshy-3d-generation	C:\Users\sufiy\.agents\skills\meshy-3d-generation\SKILL.md (+ references/animation.md, delivery.md, pipelines.md, setup.md, troubleshooting.md, visual-hosts.md; refs exist but external read was permission-blocked in-session)	Core 3D: Meshy CLI for text/image-to-3D, texture, remesh/LOD, convert, rig, animate/motion clips
S3	remotion-create	S:\Office\Meelte-Bengalore\video-generator-agents\.agents\skills\remotion-create\SKILL.md	Scaffold Remotion project for composition/render
S4	remotion-motion-graphics	S:\Office\Meelte-Bengalore\video-generator-agents\.agents\skills\remotion-motion-graphics\SKILL.md	Compose/animate scenes, overlays, transitions, Ken Burns, captions; render via Remotion
S5	remotion-render	S:\Office\Meelte-Bengalore\video-generator-agents\.agents\skills\remotion-render\SKILL.md	Render MP4/stills/frames/transparent video
S6	video-editing	S:\Office\Meelte-Bengalore\video-generator-agents\.agents\skills\video-editing\SKILL.md	End-to-end editing pipeline: FFmpeg cuts/assembly/reframe/audio, Remotion composition, ElevenLabs/fal.ai/VideoDB assets, Descript/CapCut polish
S7	sound-design-film	S:\Office\Meelte-Bengalore\video-generator-agents\.agents\skills\sound-design-film\SKILL.md	Sound design methodology (Murch): hierarchy, layering, worldizing, emotional arc, brief
S8	ffmpeg-captions-subtitles	S:\Office\Meelte-Bengalore\video-generator-agents\.agents\skills\ffmpeg-captions-subtitles\SKILL.md	Burn/add/extract/convert subtitles, drawtext, CEA captions; mentions Whisper AI transcription (FFmpeg 8.0+)
S9	caption-animation	S:\Office\Meelte-Bengalore\video-generator-agents\.agents\skills\caption-animation\SKILL.md	Word-level timed animated captions (Whisper/Remotion/CSS), safe-area placement, burn-in + sidecar SRT/VTT
S10	video-prompt-engineering	S:\Office\Meelte-Bengalore\video-generator-agents\.agents\skills\video-prompt-engineering\SKILL.md	Prompt package for AI video generation (temporal/camera/continuity/negatives/model adapters when named). Useful for AI-video stage; not a 3D renderer
S11	video-quality-review	S:\Office\Meelte-Bengalore\video-generator-agents\.agents\skills\video-quality-review\SKILL.md	QA gate for prompt package or rendered video (only if real asset exists)
S12	marketing-creative-strategy	S:\Office\Meelte-Bengalore\video-generator-agents\.agents\skills\marketing-creative-strategy\SKILL.md	Story/message/copy/claim audit for stage 1
S13	color-expert	Available skill (not read in full; name/description verified from skill list)	Color/palette/material/accessibility decisions for lookdev/lighting consistency
S14	find-skills	S:\Office\Meelte-Bengalore\video-generator-agents\.agents\skills\find-skills\SKILL.md	Discover/install additional skills (npx skills find/add)
Workspace skills examined but not suitable for 3D production (domain/style mismatch): meelte-brand-system (meelTe brand rules), flat-vector-illustration (2D flat-vector only; explicitly bans 3D/photorealism), advertising-layout-composition (2D social video layout), campaign-series-consistency (2D campaign consistency). Useful only if the 3D video must follow meelTe brand.
No available skill found for: motion capture capture/retargeting pipeline, lip-sync/viseme rig driving, cinematic 3D rendering engine (Blender/Unreal/Maya), 3D scene assembly/layout editor, AI text/image-to-video provider execution (Runway/Pika/Sora/Kling/Veo API), facial performance capture, physics cloth/hair simulation.
2) Per-skill evaluation (relevant skills)
S1. layer-3d (AVAILABLE, installed)
- Purpose/capabilities: 3D chain by separate runs: text_to_3d, image_to_3d, remesh, retexture, rig, animate. Each stage takes previous output file_id.
- Inputs: Prompt (text_to3d) or init_image/reference_image (image_to3d); init_mesh for remesh/retexture/rig/animate; topology/budget/material options per model schema (get_base_model is authority).
- Outputs: Generated mesh/asset file IDs per run (then downstream stages). (Exact file formats depend on Layer API/model; schema-driven.)
- Pipeline fit: Stages 2–6 (character/asset generation, retopology, texturing, rigging, animation). Best for prop/character mesh creation and basic animation.
- Dependencies: Layer platform/tooling/API access implied by skill; layer-image sibling mentioned for image approval (not verified as available). Spend gate/loop in sibling layer skill (missing/unknown here — gap).
- Works with others: Feeds meshes into DCC/render pipeline (external). Concept images can come from image-gen tools. Rendered clips can be edited in S6/S4/S5.
- Limitations/risks: 3D runs expensive (skill notes 20 CU gate). Thin protrusions/chains/cloth/hair unreliable. Rig expects neutral rest pose. No lighting/camera in mesh prompt. No cinematic render; outputs asset, not final video. Schema/capability must be checked before run.
- Alternatives: S2 Meshy.
S2. meshy-3d-generation (AVAILABLE, installed)
- Purpose/capabilities: Meshy CLI v0.8+ for text-to-3D, image-to-3D, texturing, remeshing/LODs, UV unwrap, format conversion (GLB/FBX/OBJ/USDZ/STL/3MF/Blender), rigging, animation/motion clips from text/reference images.
- Inputs: Text prompt or image; existing GLB/glTF for rig/unwrap/multicolor; local files (50 MiB limit) or supported URL; auth via Meshy CLI/device login.
- Outputs: 3D model assets in requested formats; downloaded files in requested location; previews when available. JSON envelope (--format json --no-update-check).
- Pipeline fit: Stages 2–6, part of 4/8 (asset generation/conversion). Strong for game/real-time asset pipeline and format conversion.
- Dependencies: Meshy CLI (meshy >=0.8.6 or DSH harness vars), Meshy account/credits, Node/npm for install, browser approval for device login.
- Works with others: Outputs GLB/FBX/OBJ for Blender/Unreal/external renderer; rendered videos/images can flow to S6/S4/S5/S8/S9. Can pair with image reference generation.
- Limitations/risks: Paid API credits; async tasks can timeout/fail; local input limits/formats; no cinematic scene render; animation/motion quality limited vs DCC/mocap; "rendered image does not establish topology quality or provide a 3D viewer" (skill). Physical printing requires meshy-3d-printing (not available).
- Alternatives: S1 Layer 3D.
S3. remotion-create (AVAILABLE, workspace)
- Purpose: Scaffold a new Remotion project/composition.
- Inputs: Empty/non-empty folder choice, project name, Node/Git.
- Outputs: Remotion project skeleton (src/index.ts, Root.tsx, scenes/components).
- Pipeline fit: Stage 9–10 setup (assembly/composition project).
- Dependencies: Node.js, npm, Git.
- Works with: S4/S5/S6/S9.
- Limitations: 2D/motion-graphics composition framework; not a 3D renderer. 3D footage must be pre-rendered.
S4. remotion-motion-graphics (AVAILABLE, workspace)
- Purpose: Build/edit professional motion graphics in Remotion (React frame-by-frame rendering).
- Inputs: Assets in public/ (images/video/audio), composition spec, fps/duration/size, brand/theme.
- Outputs: React compositions; rendered frames/video via render command.
- Pipeline fit: Stages 7/9/10/11 (camera-like motion on 2D planes, scene composition, titles/overlays, data visuals, final assembly of rendered 3D clips).
- Dependencies: Remotion/React/Node; Chromium/headless shell for rendering; optional @remotion/* packages; ffprobe/ffmpeg useful.
- Works with: S3/S5/S6/S8/S9; can composite pre-rendered 3D clips (<OffthreadVideo>), images, audio.
- Limitations: Not true 3D. No character rigging/lip-sync. "Render, inspect frames, fix" loop mandatory. Needs actual assets.
S5. remotion-render (AVAILABLE, workspace)
- Purpose: Render Remotion composition/still/frame sequence; transparent video options.
- Inputs: Composition ID, props, output path, codec/pixel-format options.
- Outputs: MP4/MOV/WebM/still PNG/frame sequence.
- Pipeline fit: Stage 11 export; also intermediate still checks.
- Dependencies: Remotion CLI/project, browser binary.
- Works with: S3/S4/S9.
- Limitations: Rendering only; quality depends on composition.
S6. video-editing (AVAILABLE, workspace)
- Purpose: AI-assisted editing of real footage (not full generation). Pipeline: capture -> organize (Claude/Codex) -> FFmpeg deterministic cuts -> Remotion composition -> generated assets (ElevenLabs/fal.ai/VideoDB) -> Descript/CapCut polish.
- Inputs: Raw footage/video/audio/transcripts, edit decision list, scripts/prompts.
- Outputs: Cut/assembled/normalized/reframed videos, proxies, audio extracts, overlays/compositions, final exports.
- Pipeline fit: Stages 1 (script/structure assist), 7 (assembly), 9-11 (integration, post, export), partial 10 (audio via ElevenLabs/VideoDB/fal.ai references).
- Dependencies: FFmpeg/ffprobe; Remotion/Node; optional ElevenLabs API key, fal.ai, VideoDB, Descript/CapCut. Some tools external.
- Works with: S4/S5/S7/S8/S9; can ingest 3D-rendered clips.
- Limitations: Not 3D generation. External APIs/tools may require keys/accounts. Human taste/polish layer needed.
S7. sound-design-film (AVAILABLE, workspace)
- Purpose: Murch-method sound design planning: hierarchy, law of two-and-a-half, worldizing, emotional arcs, sound brief.
- Inputs: Video description, emotional goal, current audio, references.
- Outputs: Sound design plan/brief/checklists (guidance, not audio files).
- Pipeline fit: Stage 10 (sound design planning) and informs Stage 9.
- Dependencies: None to produce plan; actual production needs DAW/audio assets/tools.
- Works with: S6 (editing/mix), S8/S9 (dialogue/captions alignment), external audio tools.
- Limitations: Guidance only; cannot generate/edit audio files.
S8. ffmpeg-captions-subtitles (AVAILABLE, workspace)
- Purpose: Subtitle/caption operations via FFmpeg: burn SRT/ASS/VTT, soft subs, extract/convert, styling, drawtext, CEA-608/708, Whisper transcription mention (FFmpeg 8.0+).
- Inputs: Video/audio, subtitle files, text/styles/timing.
- Outputs: Subtitled video files, subtitle files (.srt/.ass/.vtt), extracted captions.
- Pipeline fit: Stage 10/11 (captions, final delivery), support for Stage 6 (transcription aid).
- Dependencies: FFmpeg (and ffprobe); fonts; optional Whisper-capable FFmpeg build for transcription.
- Works with: S6/S9/S4/S5.
- Limitations: Not lip-sync. Whisper availability depends on FFmpeg build. Styling/positioning needs care.
S9. caption-animation (AVAILABLE, workspace)
- Purpose: Word-level animated captions (karaoke/pop/highlight), 9:16 safe-area, burn-in + sidecar SRT/VTT.
- Inputs: Audio/voiceover transcript with word timestamps (Whisper/AssemblyAI/SRT), Remotion project.
- Outputs: Remotion caption composition, burned MP4/GIF, sidecar SRT/VTT.
- Pipeline fit: Stage 10/11 (captioning/post), supports narrated 3D videos.
- Dependencies: Remotion/Node; transcription source for word timestamps (@remotion/install-whisper-cpp suggested, or external ASR).
- Works with: S3/S4/S5/S6/S8.
- Limitations: Requires accurate word timestamps; not speech generation; not lip-sync.
S10. video-prompt-engineering (AVAILABLE, workspace)
- Purpose: Convert approved brief/shot plan into provider-neutral text-to-video prompt package (temporal action, camera, continuity, negatives, model adapter notes).
- Inputs: VideoBrief, composition, shot plan, brand constraints, caption/motion/audio plans, optional named provider.
- Outputs: VideoPromptPackage JSON-like contract (main/negative prompt, shot plan, renderer split, metadata).
- Pipeline fit: Stage 7/9 when using AI video generators; also useful as structured shot-direction spec for 3D animation/render planning.
- Dependencies: Upstream brief/shot plan; no provider API required.
- Works with: S11/S12; can feed external AI video tools (Veo/Kling/Runway/Sora/Pika) manually/API.
- Limitations: Produces prompt package only; does not generate/render video. MeelTe-oriented constraints in examples but method is general.
S11. video-quality-review (AVAILABLE, workspace)
- Purpose: QA gate for prompt package or real rendered video (not both confused). Scored dimensions, hard blockers, routing.
- Inputs: Brief, plan, prompt package, constraints, plans, optional real asset.
- Outputs: Structured review verdict (pass/pass_with_notes/revise/fail) with issues/owners.
- Pipeline fit: QA after stages 1/7/9/10/11.
- Dependencies: Review inputs; rendered review only when real asset exists.
- Works with: S10/S12/S6.
- Limitations: Policy/guidance-oriented; cannot run perceptual video analysis automatically.
S12. marketing-creative-strategy (AVAILABLE, workspace)
- Purpose: Turn brief into one message, audience insight, headline/support/CTA, claim audit.
- Inputs: Objective, audience, supplied copy/facts, platform/CTA needs.
- Outputs: campaign_message contract.
- Pipeline fit: Stage 1 (story/script/message foundation).
- Dependencies: Brief facts from user.
- Works with: S10/S11; upstream of all production.
- Limitations: Marketing-copy focused; not cinematic scriptwriting/dialogue/shot screenplay.
S13. color-expert (AVAILABLE, listed)
- Purpose: Color theory/naming/spaces/palettes/contrast/conversion.
- Inputs: Color task/context.
- Outputs: Color guidance/palette decisions.
- Pipeline fit: Stages 2/4/8 (character/material/lighting palette coherence).
- Dependencies: None.
- Limitations: Advisory; no 3D material authoring.
S14. find-skills (AVAILABLE, workspace)
- Purpose: Discover/install ecosystem skills.
- Inputs: Need/query.
- Outputs: Skill candidates/install commands.
- Pipeline fit: Meta — fill capability gaps (e.g., Blender/Unreal/ElevenLabs/lip-sync skills if published).
- Dependencies: npx skills CLI / network.
- Limitations: No shell execution in this session; install quality must be verified.
3) End-to-end 3D AI video workflow (designed)
Stage	Goal	Primary skill/tool	Inputs	Outputs	Feeds next
1. Story & script	Define objective, audience, scenes, beats, VO/dialogue, claims	S12 marketing-creative-strategy (message) + manual/script drafting; S11 for QA	Brief, product facts, duration/platform	Script/scene table, approved copy, VO text, claim-audited lines	Stages 2,6,7,10
2. Character concept & 3D character generation	Create consistent character(s)/props	S2 meshy-3d-generation or S1 layer-3d (image-to-3D preferred when concept exists)	Character brief, reference image/prompt, style, topology/budget/material target	GLB/FBX/OBJ model(s), textures, preview images	3,4,5,8
3. Character consistency across scenes	Lock identity/wardrobe/proportions/materials	S1/S2 (reuse same source model/file_id; remesh/retexture, not regenerate) + asset bible (manual)	Approved hero model, turnaround refs, scene list	Canonical model IDs/files, texture set, consistency sheet	5,7,8
4. Environment & 3D asset generation	Build sets/props	S2/S1 for assets/props; external DCC (Blender/Unreal) for scene assembly	Scene briefs, prop list, style refs	Environment/prop assets (GLB/FBX), set layout	7,8
5. Character rigging & animation	Make characters movable	S2 (rigging, animation, motion clips) or S1 (rig, animate); external Blender/Mixamo for complex rigs	Neutral-pose mesh, motion description/preset/reference	Rigged model, animation clips (FBX/GLB)	6,7,8
6. Voice generation & lip sync	Produce dialogue/VO and mouth sync	External: ElevenLabs/PlayHT/Azure TTS (voice), Rhubarb/OVR LipSync/Wav2Lip/SadTalker/Blender lip-sync (visemes). S8 Whisper can help transcription/timing; S6 references ElevenLabs/VideoDB	Script, voice style, language	VO WAV/MP3, timestamps/phonemes/viseme track, lip-synced render	7,9,10
7. Scene composition & camera direction	Block scenes, camera, timing	S10 (shot plan/prompt contract) for structure; external 3D DCC/engine (Blender/Unreal/Cinema4D) for real 3D camera; S4 for 2D compositing of rendered clips	Script, assets, rigged animations, VO timing	Shot list/animatic, camera keys, sequenced scenes	8,9
8. Lighting, materials, rendering	Cinematic final frames	External renderer: Blender Cycles/Eevee, Unreal Sequencer/Movie Render Queue, etc. (S2/S1 provide PBR textures where supported)	Rigged/animated scene, materials, lights, camera	Rendered image sequences/MP4 shots (real assets)	9,10
9. Video generation & scene integration	Assemble AI/3D shots into sequence	S6 (FFmpeg concat/cuts/normalize/reframe) + S4/S3/S5 (Remotion composition/overlays/transitions)	Rendered clips, VO, music/SFX, shot order	Assembled master sequence	10,11
10. Sound design & post-production	Dialogue/music/SFX/captions/color polish	S7 (sound brief) + S6 (FFmpeg loudnorm/mix workflow) + S8/S9 (captions) + external DAW/Descript/CapCut	Assembled sequence, VO, SFX/music assets	Mixed audio, captioned/subtitled master, graded export candidate	11
11. Final video export	Deliver platform-ready files	S5 (Remotion render) / S6 FFmpeg export/reframe; S11 QA	Final composition/master	Final MP4/MOV/WebM + captions sidecar + delivery report	Done
Critical reality check: The available skills can generate 3D assets (S1/S2), plan/review (S10-S12), and compose/edit/render 2D video (S3-S6,S8-S9). They cannot by themselves produce cinematic 3D-rendered character animation with lip-sync in a 3D engine. Stages 5-8 require external 3D/DCC/render/voice/lip-sync tools.
4) Recommended best skill stack
Essential (actually usable now)
Skill	Why essential
meshy-3d-generation (S2)	Most complete available 3D-asset skill: text/image-to-3D, texture, remesh/LOD, UV, format conversion, rig, animate, CLI-driven downloadable outputs.
remotion-motion-graphics (S4)	Composes rendered 3D clips/images/audio into final motion video; deterministic, inspectable.
remotion-render (S5)	Actual video/still export.
video-editing (S6)	FFmpeg assembly/cuts/normalize/reframe; practical glue for real footage/renders.
sound-design-film (S7)	Prevents bad audio mix; gives production-ready sound brief.
Recommended supporting
Skill	Role
layer-3d (S1)	Alternative/second 3D generator for mesh/rig/animate; useful when Meshy unavailable or different model behavior desired.
remotion-create (S3)	Clean project bootstrap.
ffmpeg-captions-subtitles (S8)	Subtitle burn-in/extraction/conversion; final delivery compliance.
caption-animation (S9)	High-retention word-timed captions for social/video ads.
video-quality-review (S11)	QA gate before delivery.
marketing-creative-strategy (S12)	Structured script/message/claim control for stage 1.
Optional advanced
Skill	Role
video-prompt-engineering (S10)	When also generating AI video shots (Veo/Kling/Runway/Sora/Pika) or needing strict shot-plan contracts.
color-expert (S13)	Palette/material/color consistency across assets and renders.
find-skills (S14)	Discover missing-skill integrations (Blender MCP, ElevenLabs, lip-sync, etc.).
Alternatives for missing capabilities (external tools/APIs — NOT available as skills here)
Missing capability	Recommended external option	How it connects
3D DCC/scene assembly/cinematic render	Blender (Cycles/Eevee), Unreal Engine, Cinema 4D	Import S2/S1 GLB/FBX; animate/camera/light/render image sequences/video
Motion capture / retargeting	Mixamo (auto-rig/anim library), Rokoko, Plask, DeepMotion, Move AI	Export FBX/BVH to Blender/Unreal; retarget to rigged character
Voice generation	ElevenLabs, Azure Neural TTS, PlayHT, OpenAI TTS	Export WAV/MP3 + timestamps; used by S6/S8/S9 and lip-sync
Lip sync / visemes	Rhubarb Lip Sync (Blender), NVIDIA Audio2Face, Wav2Lip/SadTalker (video-face), D-ID/HeyGen (talking-head, not 3D pipeline)	Drive character mouth shapes from VO; render in DCC
AI video generation (text/image-to-video)	Runway, Pika, Kling, Luma, Sora, Veo (APIs/UIs)	Use S10 prompt package; ingest outputs into S6/S4
Music/SFX generation	ElevenLabs SFX/music, fal.ai (per S6), Suno/Udio (license-check), freesound libraries	Mix in DAW/FFmpeg per S7 plan
Editing polish UI	Descript, CapCut, DaVinci Resolve	Final human taste pass (S6 layer 6)
3D printing variant	meshy-3d-printing (mentioned, not installed)	Only if physical output needed
5) End-to-end architecture & dependency map
[Brief / Product facts]
        |
        v
(Stage 1) Script + Message + Claim Audit
  S12 marketing-creative-strategy -> script/shot table/copy
        |
        +----------------------------------------------+
        |                                              |
        v                                              v
(Stage 2/4) 3D Character/Asset Generation        (Stage 6a) Voice
  S2 meshy-3d-generation (preferred)               External TTS (ElevenLabs/Azure/etc.)
  S1 layer-3d (alternative)                        -> VO.wav + timestamps/phonemes
  -> concept image? (external image gen)                 |
  -> image_to_3d / text_to_3d                            v
  -> remesh/retexture/format conversion         (Stage 6b) Lip Sync (EXTERNAL)
        |                                        Rhubarb/Audio2Face/Wav2Lip pipeline
        v                                        -> viseme track / lip-synced animation
(Stage 3) Consistency lock                               |
  reuse same model/file_id + asset bible                 |
        |                                                |
        v                                                |
(Stage 5) Rig + Animation                                |
  S2 rig/animate or S1 rig/animate                      |
  (complex: Mixamo/Blender mocap retarget - EXTERNAL)    |
        |                                                |
        +----------------------+-------------------------+
                               v
                 (Stage 7) Scene composition + camera
                   S10 shot/prompt plan (structure)
                   EXTERNAL Blender/Unreal scene assembly
                   -> blocked shots, camera keys, animatic
                               |
                               v
                 (Stage 8) Lighting/materials/render (EXTERNAL)
                   Blender Cycles/Eevee or Unreal MRQ
                   -> rendered shots (PNG seq / ProRes / MP4)
                               |
                               v
                 (Stage 9) Assembly/integration
                   S6 FFmpeg cut/concat/normalize/reframe
                   S4 Remotion motion graphics/overlays/transitions
                   S5 render
                               |
                               v
                 (Stage 10) Sound + captions + post
                   S7 sound-design-film brief
                   S8 ffmpeg-captions-subtitles
                   S9 caption-animation (word-timed)
                   S6 audio mix / external DAW / Descript-CapCut
                               |
                               v
                 (Stage 11) QA + export
                   S11 video-quality-review (real-asset mode only if real render)
                   S5/S6 final export + sidecar SRT/VTT
                               |
                               v
                     Final deliverables (truthfully labeled)
Dependency rules (practical):
- S2/S1 asset generation -> format conversion (GLB/FBX) -> DCC import.
- Neutral rest-pose mesh -> rig -> animation (do not rig action pose; per S1/S2).
- VO timestamps -> lip-sync/visemes -> facial animation -> render.
- Rendered clips (real) -> S6/S4 assembly -> S8/S9 captions -> S5/S6 export -> S11 rendered review.
- No real render = no "rendered video" claim (S11 hard blocker/policy).
6) Missing capabilities / gaps (must be handled explicitly)
 1. No 3D cinematic renderer skill (Blender/Unreal/Maya). S1/S2 produce assets, not final cinematic shots.
 2. No true motion-capture skill. S1/S2 offer AI animation/motion clips; not mocap capture/cleanup/retargeting.
 3. No lip-sync/viseme skill. Cannot drive 3D facial phonemes from audio with available skills.
 4. No voice-generation skill. S6 mentions ElevenLabs/VideoDB but API setup is external.
 5. No AI text/image-to-video execution skill. S10 creates prompt packages only.
 6. No 3D scene layout/physics/cloth-hair simulation skill.
 7. No automatic render-farm/orchestration skill.
 8. Meshy references unreadable in-session due to external-directory permission (C:\Users\sufiy\.agents\skills\meshy-3d-generation\references/*); used main SKILL.md.
 9. layer-3d depends on Layer tool/schema/spend gate; actual execution requires Layer access and model schema checks.
10. Character consistency across multi-shot 3D animation is partially supported (same model file/ID) but not guaranteed at cinematic performance level without DCC control.
7) Practical implementation plan (start at character generation, end at final render)
Phase 0 — Preflight (no generation)
1. Confirm deliverable: 3D asset pack, animated 3D clips, or final edited video; target length/aspect/platform.
2. Confirm tool access: Meshy account/CLI auth (S2) and/or Layer access (S1), FFmpeg, Node/Remotion, external renderer (Blender/Unreal), optional ElevenLabs.
3. Create project folders: brief/, script/, refs/, 3d/models/, 3d/rigs/, 3d/anim/, audio/vo/, audio/sfx_music/, renders/shots/, edit/remotion/, captions/, deliverables/.
Phase 1 — Script/story lock
4. Use S12 to produce outcome-focused message/copy; draft scene-by-scene script (VO, on-screen text, action, duration).
5. Run S11-style checklist manually: no invented claims; timings sum; copy approved.
Phase 2 — Character concept & canonical 3D model
6. Create/collect a clean character concept image (front/3-quarter, neutral pose, plain background). If no image tool is available, generate externally; keep it approved.
7. Use S2 Meshy (image-to-3d preferred) with target stated (real-time/game/render), format (GLB/FBX), PBR textures as needed. Record task IDs/assets.
8. If silhouette/topology off: remesh/retexture on same asset; do not regenerate from scratch unless necessary.
9. Export canonical model (GLB for web/preview, FBX for DCC/animation pipeline). Save asset bible (prompt, seed/task IDs, proportions, wardrobe, colors).
Phase 3 — Consistency lock
10. Reuse canonical model/file ID for variants (outfit/prop changes via retexture/remesh only when intended).
11. Build turnaround/reference sheet (renders/stills) for every recurring character/prop.
Phase 4 — Environment/assets
12. Generate props/environments with S2/S1 (simple assets) or model in Blender for complex sets.
13. Assemble scene in Blender/Unreal; keep scale, lighting direction, and color script consistent.
Phase 5 — Rig & animation
14. Ensure neutral rest pose; rig with S2 rigging (or Blender/Mixamo for advanced control).
15. Animate: S2 motion clips/text animation for simple moves; Mixamo/Blender/mocap retarget for complex acting. Export FBX/GLB animation clips.
16. Verify foot contact, intersections, and loop points per shot.
Phase 6 — Voice & lip sync
17. Generate VO externally (ElevenLabs/Azure/etc.) from approved script; save WAV + timestamps.
18. Create phoneme/viseme track (Rhubarb/Audio2Face). Apply to character face rig in Blender/Unreal.
19. Re-render dialogue shots after lip-sync validation.
Phase 7 — Camera/scene composition
20. Use S10 structure (or a shot table) for per-shot action/camera/duration/continuity.
21. Block cameras in DCC (one purposeful move per shot; safe framing). Add shot IDs and timecodes.
Phase 8 — Lighting, materials, final 3D render
22. Apply/verify PBR materials, key/fill/rim lighting, shadows, and color consistency (S13 can guide palette).
23. Render test stills per shot; fix artifacts.
24. Render final shots (image sequence or high-quality video) with named outputs: shot_01_v001.mp4, etc.
Phase 9 — Edit & integration
25. Use S6 FFmpeg to trim/normalize/concat rendered shots; create proxy if needed.
26. Use S3/S4 to build Remotion project for titles, overlays, transitions, lower thirds, end card; keep motion rules (easing, stagger, exits).
27. Render previews/stills with S5; inspect before full encode.
Phase 10 — Sound, captions, post
28. Draft sound brief with S7 (dialogue/music/SFX hierarchy, emotional arc).
29. Add VO/music/SFX; loudness-normalize (ffmpeg loudnorm per S6). Keep rights/licensing tracked.
30. Generate word-timed transcript; create animated captions with S9 and/or burn subtitles with S8; also export sidecar .srt/.vtt.
31. Final polish in Descript/CapCut/DaVinci if needed (human taste pass).
Phase 11 — QA and final export
32. Run S11 review: if only prompt/package exists, mark prompt_package; if real render exists, review real asset. Check timing sum, continuity, copy accuracy, caption safe areas, audio sync.
33. Export deliverables with S5/S6 (platform-specific aspect/resolution; e.g., 16:9 master, 9:16 reframed).
34. Deliver package: script, asset bible, model IDs/files, VO/caption files, shot renders, final master, QA report, and known limitations (including “no video rendered” only if true).
Smallest viable starting path (uses available skills + minimal externals): S12 script -> S2 image-to-3D character/props -> external Blender simple rig/animate/render -> S6 FFmpeg assembly -> S7 sound brief + external VO/music -> S9/S8 captions -> S5/S6 export -> S11 QA. This is the most realistic path given current skill coverage.
Orchestrator · Big Pickle · 6m 13s · 54.0 tok/s
add all this skill in @.agents/skills\  folder
 dir  .agents/skills\ 
+2 edits, 5 thoughts, 4 reads, 4 tools
I couldn’t add the skills because file-write operations are permission-denied in this session (write to .agents/skills/... was rejected; no shell/execute tool is available). I also can’t copy the external source files directly (reads under C:\Users\sufiy\.agents\skills\... were blocked as external_directory).
Skills to add to .agents/skills/ (from the research)
Directly relevant to the 3D video workflow (add these):
- layer-3d (source: C:\Users\sufiy\.agents\skills\layer-3d\SKILL.md)
- meshy-3d-generation (source: C:\Users\sufiy\.agents\skills\meshy-3d-generation\SKILL.md + references/ files: setup.md, pipelines.md, animation.md, delivery.md, visual-hosts.md, troubleshooting.md)
- color-expert (optional but useful; source: C:\Users\sufiy\.agents\skills\color-expert\SKILL.md + its references/ tree if you want full fidelity)
Already present in .agents/skills/ (no action needed):
advertising-layout-composition, campaign-series-consistency, caption-animation, ffmpeg-captions-subtitles, find-skills, flat-vector-illustration, marketing-creative-strategy, meelte-brand-system, remotion-create, remotion-motion-graphics, remotion-render, sound-design-film, video-editing, video-prompt-engineering, video-quality-review, README.md.
Ready-to-run PowerShell (copies what’s needed)
Run from the repo root (S:\Office\Meelte-Bengalore\video-generator-agents):
$dest = ".agents/skills"
$src  = "C:\Users\sufiy\.agents\skills"

# Core 3D skills
New-Item -ItemType Directory -Force -Path "$dest/layer-3d" | Out-Null
Copy-Item "$src/layer-3d/SKILL.md" "$dest/layer-3d/SKILL.md" -Force

New-Item -ItemType Directory -Force -Path "$dest/meshy-3d-generation/references" | Out-Null
Copy-Item "$src/meshy-3d-generation/SKILL.md" "$dest/meshy-3d-generation/SKILL.md" -Force
Copy-Item "$src/meshy-3d-generation/references/*" "$dest/meshy-3d-generation/references/" -Recurse -Force

# Optional (color/lookdev support)
New-Item -ItemType Directory -Force -Path "$dest/color-expert" | Out-Null
Copy-Item "$src/color-expert/*" "$dest/color-expert/" -Recurse -Force
After copying (recommended)
1. Update .agents/skills/README.md to list the new skills (e.g., add a “3D asset generation (optional/external)” table for layer-3d, meshy-3d-generation, color-expert) and note external dependencies (Layer access/CUs for layer-3d; Meshy CLI/auth/credits for meshy-3d-generation).
2. Verify discovery:
- Get-ChildItem .agents/skills/*/SKILL.md | Select-Object FullName
3. If you want, grant me write permission (or run the command above) and I’ll also patch README.md to register the added skills cleanly.