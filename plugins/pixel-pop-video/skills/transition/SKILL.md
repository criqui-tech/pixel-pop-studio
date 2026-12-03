---
name: transition
description: "Adds transitions between clips: crossfade, dissolve, dip to black/white, slide, push, wipe, circle, zoom, pixelize, blur, plus energetic ones drawn by the engine (whip-pan, glitch, flash, zoom-transition, light-leak, film-burn). Use it with /transition, or when someone asks for transitions, smoother cuts or a more dynamic edit."
---

# /transition

Transitions live in the timeline: each clip's `transition` is the transition into the next clip.

## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Warnings starting with `WARN_` are informational (the engine falls back automatically).
2. Read `~/.pixelpop/engine/EDITOR.md` and follow its flow. Read the brand style from `.pixelpop/design-system.md` in the project (see EDITOR.md "Style").

## Choose by energy (from motion-graphics rules)
| Energy | Use |
|---|---|
| Calm / premium | `crossfade`, `dissolve`, `dip-black`, `zoom-in`, `light-leak` |
| Medium | `slide-*`, `push-*`, `wipe-*`, `circle-open`, `blur` |
| High / hype | `whip-pan`, `glitch`, `flash`, `zoom-transition`, `film-burn` |
- Max 2–3 transition families per video. Cut on the beat or on the spoken key word. 0.3–0.6 s for most; energetic ones 0.3–0.45 s.
- Over a single recorded clip (no clip boundary), use the layer effects `whip-pan`, `glitch`, `flash`, `zoom-transition`, `light-leak` or `film-burn` centered on the cut moment.

## Timeline
```json
{"src": "a.mp4", "transition": {"type": "push-left", "duration": 0.4}}
```
Types: `cut`, `crossfade`, `dissolve`, `dip-black`, `dip-white`, `slide-left|right|up|down`, `push-left|right|up|down`, `wipe-left|right|up|down`, `circle-open`, `circle-close`, `zoom-in`, `pixelize`, `radial`, `blur`, `squeeze`, `diagonal`, `whip-pan`, `glitch`, `flash`, `zoom-transition`, `light-leak`, `film-burn`.

## Layer (over a cut in one video)
```json
{"effect": "light-leak", "from": 7.8, "to": 8.6, "color": "#FFB36B", "intensity": 1}
```
