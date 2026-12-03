---
name: section
description: "Section divider ('Part 2', 'Step 3') as a label above the face or as a full-screen curtain. Use it with /section and a video, or when someone asks for it."
---

# /section

Section divider ('Part 2', 'Step 3') as a label above the face or as a full-screen curtain.

## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; shared with `pixel-pop-video`; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Lines starting with `WARN_` are informational.
2. Read `~/.pixelpop/engine/TYPE.md` and follow its flow: brand, video, moments, plan, control stills, render. Fonts and colors come from the project's `.pixelpop/design-system.md` (TYPE.md "Brand first").

## When to use it
- When the speaker moves to a new part, step or tip. Bar mode 2–3 s; `fullscreen` 1.5–2 s (it hides the speaker).
- Labels in the brand language ("PASO 2", "PARTE 3"). For horizontal long videos `/chapter-card` (pixel-pop-video) is also available.

## Layer
```json
{"effect": "section", "from": 20.1, "to": 22.6, "label": "Paso 2", "title": "Revisa el historial"}
```
Options: `label`, `title`, `mode` (`bar` default / `fullscreen`), `color`, `background` (fullscreen), `font`, `y`.

Can be combined with any other text of this plugin, and with `pixel-pop-video` effects, in the same plan (see TYPE.md).
