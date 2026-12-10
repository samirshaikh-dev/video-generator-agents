# meelTe Video and Creative Skills

Reusable skill modules for the meelTe video-prompt workflow in
[`pipeline.md`](../../pipeline.md). Each skill is discovered by its folder and
contains its own procedure, output contract, checklist, and failure cases.

## Core workflow skills

| Skill | Owns | Output |
|---|---|---|
| [`meelte-brand-system`](meelte-brand-system/SKILL.md) | Brand palette, typography, tone, logo, and constraints | `brand_constraints` |
| [`marketing-creative-strategy`](marketing-creative-strategy/SKILL.md) | Audience insight, message, copy, and claims | `campaign_message` |
| [`advertising-layout-composition`](advertising-layout-composition/SKILL.md) | Video framing, social ratios, safe areas, shot composition | `video_composition` |
| [`flat-vector-illustration`](flat-vector-illustration/SKILL.md) | Illustrated character/prop design, motion bounds, continuity | `illustration_spec` |
| [`video-prompt-engineering`](video-prompt-engineering/SKILL.md) | Time-aware provider-neutral prompt, negatives, model notes | `VideoPromptPackage` |
| [`video-quality-review`](video-quality-review/SKILL.md) | Prompt QA; rendered-video QA only when a real asset exists | `QualityReview` |
| [`campaign-series-consistency`](campaign-series-consistency/SKILL.md) | Shared style and controlled variation across a video series | `series` |

Image-only prompt authoring, image quality review, and image asset finishing
skills have been removed. The former image-specific OpenCode agent prompts
have been migrated to the video roles listed in `AGENTS.md`.

## Optional post-production skills

Use only when a rendered asset exists or the user explicitly requests
post-production. They are not required to create a prompt package.

| Skill | Owns |
|---|---|
| [`remotion-motion-graphics`](remotion-motion-graphics/SKILL.md) | Legacy motion graphics reference (Remotion removed) |
| [`gemini-veo-pipeline`](gemini-veo-pipeline/SKILL.md) | Dynamic `reference/` analysis, Veo shots, Gemini TTS/captions, FFmpeg MP4 assembly |
| [`caption-animation`](caption-animation/SKILL.md) | Word-level animated captions and safe placement |
| [`ffmpeg-captions-subtitles`](ffmpeg-captions-subtitles/SKILL.md) | Subtitle conversion and burn-in |
| [`sound-design-film`](sound-design-film/SKILL.md) | SFX, music, voice, and audio layering |
| [`video-editing`](video-editing/SKILL.md) | Assembly, cuts, reframing, and muxing |

## 3D / asset-generation support skills (optional, external tools)

These are not part of the default meelTe 2D prompt-package workflow. Use them
only when the request explicitly calls for 3D asset generation/animation or
supporting color/lookdev work. They may require external accounts, CLIs,
credits, or model access.

| Skill | Owns | Notes |
|---|---|---|
| [`layer-3d`](layer-3d/SKILL.md) | Layer-based 3D mesh generation/remesh/retexture/rig/animate workflow | Requires Layer access/tool schema; follow spend/approval gates |
| [`meshy-3d-generation`](meshy-3d-generation/SKILL.md) | Meshy CLI 3D generation, texturing, remesh/LOD, rigging, animation, conversion | Requires Meshy CLI/auth/credits; references may need to be added if full docs are copied |
| [`color-expert`](color-expert/SKILL.md) | Color theory, ramps, contrast, palette decisions for lookdev/UI/post | Compact workspace copy; original full references live in installed skill source |

`find-skills` is a general discovery helper, not part of the meelTe workflow.

## Shared configuration

`brand/meelte-brand.json` is the source of truth for brand rules and existing
format targets. Skills read it; do not copy palette values into prompt
templates. Provider constraints belong in a named model adapter or documented
assumption, never in the provider-neutral creative contract.

## Workflow

```
VideoBrief
  -> meelte-brand-system             (constraints and conflicts)
  -> marketing-creative-strategy     (message and approved copy)
  -> video director / shot plan      (timing, action, camera, continuity)
  -> advertising-layout-composition  (platform-specific video composition)
  -> flat-vector-illustration        (visual and motion continuity)
  -> video-prompt-engineering        (provider-neutral prompt)
  -> video-quality-review            (prompt gate)
  -> optional provider generation    (only when configured and requested)
  -> optional post-production        (only with a rendered asset)
```

The OpenCode specialist agents live in `.opencode/agents/`. The video generator
role is optional: no provider adapter is configured, so it must fail honestly
until an authorized provider is added.

## Adding a skill

1. Create `.agents/skills/<kebab-case-name>/SKILL.md`.
2. Add frontmatter with `name` and a trigger-oriented `description`.
3. Include purpose, inputs, procedure, output contract, checklist, examples,
   constraints, and failure cases.
4. Put detailed references in `references/` and deterministic tooling in
   `scripts/`.
5. Add the skill to the appropriate table above.

Do not create empty skill folders or claim a skill exists before its files are
present.
