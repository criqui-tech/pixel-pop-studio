---
name: flash
description: White (or colored) flash on a cut or change of idea in a video. Use it with /flash and a video, or when someone asks for a flash, a burst of light or a light transition.
---

# /flash

A burst that comes in fast and fades out smoothly. It works as a transition on a cut, when changing idea or to underline a number or a punchline.

## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Warnings starting with `WARN_` are informational (the engine falls back automatically).
2. Read `~/.pixelpop/engine/EDITOR.md` and follow its flow: video, moments, plan, control stills, render. Read the brand style from `.pixelpop/design-system.md` in the project (see EDITOR.md "Style").

## When to use it
- Look for cuts and changes of idea: the start of a new phrase after a pause, "pero", "entonces", "ahora".
- `from` = the instant of the cut. `to` = `from` + 0.3 to 0.5 s.
- No more than 3 or 4 per video so it doesn't get tiring.

## Layer
```json
{"effect": "flash", "from": 8.2, "to": 8.55, "color": "#FFFFFF"}
```
Options: `color` (white by default; any hex color), `intensity` (1; from 0.4 to 1).

Can be combined with any other effect in the pack in the same plan (see EDITOR.md).
