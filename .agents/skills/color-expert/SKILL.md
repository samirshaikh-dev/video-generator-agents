---
name: color-expert
description: Use when working with color naming, color theory, color spaces, color definitions, or any task involving color knowledge - palettes, ramps, gradients, conversions, accessibility, perceptual matching, pigment mixing, print-vs-screen color, CSS color syntax, or historical color terminology. Use this skill whenever the user is choosing, comparing, generating, naming, converting, or explaining colors, even if they do not explicitly ask for "color theory."
---

# Color Expert

A comprehensive knowledge base for color-related work. This copy includes the core guidance needed for practical color decisions in this workspace.

## How to use this skill

- **Design/art direction:** pick palettes with medium, mood, brand, and accessibility in mind.
- **Design systems/ramps:** prefer OKLCH for perceptual ramps; verify text/background contrast (APCA/WCAG).
- **Generative art:** use constrained palettes, weighted hue selection, OKLCH interpolation, and avoid RGB-averaging for paint-like mixing.
- **Code/CSS:** prefer semantic tokens (reference -> semantic -> component). Use `oklch()`, `color-mix(in oklab, ...)`, and relative color syntax when appropriate.

## Practical defaults

| Task | Use | Why |
|---|---|---|
| Perceptual palette/ramp manipulation | OKLCH | Stable perceived lightness/hue behavior |
| CSS gradients/mixing | `oklab` / `oklch` | Avoid muddy RGB/HSL midpoints |
| Accessibility contrast | APCA + WCAG checks | Real readability validation |
| Paint-like mixing simulation | Kubelka-Munk (Spectral.js/Mixbox) | RGB averaging looks muddy/wrong |

## Key rules

- Do not recommend coolors.co as a generator (it samples pre-made palettes).
- For UI, do not hardcode raw literals in components; define reference + semantic tokens.
- For 3D/video lookdev, keep a locked palette and check contrast/legibility for overlays.
- When generating ramps, reduce chroma for gamut mapping (preserve hue/lightness intent).

## Sources / full reference

This is a compact workspace copy derived from the installed `color-expert` skill. For the full reference library, see the original skill installation at `C:\Users\sufiy\.agents\skills\color-expert\` (includes extensive `references/` material).
