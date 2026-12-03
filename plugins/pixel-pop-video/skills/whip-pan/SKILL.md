---
name: whip-pan
description: "Whip pan transition: the image shoots off to one side with motion blur and comes back in, ideal on a cut or change of idea. Use it with /whip-pan and a video, or when someone asks for a whip pan, a swipe or a fast transition."
---

# /whip-pan

Whip pan transition: the image shoots off to one side with motion blur and comes back in. It works on a cut or when the person changes idea.

## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Warnings starting with `WARN_` are informational (the engine falls back automatically).
2. Read `~/.pixelpop/engine/EDITOR.md` and follow its flow: video, moments, plan, control stills, render. Read the brand style from `.pixelpop/design-system.md` in the project (see EDITOR.md "Style").

## When to use it
- Look for cuts and changes of idea: the start of a new phrase after a pause, "pero", "ahora", "lo segundo".
- `from` = 0.2 s before the change; `to` = `from` + 0.35 to 0.5 s. No more than 3 or 4 per video.

## Layer
```json
{"effect": "whip-pan", "from": 4.15, "to": 4.55, "direction": "left"}
```
Options: `direction`: `"left"` (default) or `"right"`.

Can be combined with any other effect in the pack in the same plan (see EDITOR.md).
