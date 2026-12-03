---
name: sticker
description: "Turns the person or an object in the video into a sticker: white border, shadow and a small jump forward. Use it with /sticker and the video, or when someone asks for a sticker effect, a cut-out with white border, or something popping off the screen. Content is Spanish by default."
---

# /sticker

The person or the object pops out as a cut-out sticker with a white border and shadow, grows a little and tilts, and goes back to its place at the end.

## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Warnings starting with `WARN_` are informational (the engine falls back automatically).
2. Read `~/.pixelpop/engine/EDITOR.md` and follow its flow: video, moments, plan, control stills, render. Read the brand style from `.pixelpop/design-system.md` in the project (see EDITOR.md "Style").

## When to use it
- To present a product ("¡este es!") or on a fun moment, 1 to 3 s.

## Layer
```json
{"effect": "sticker", "from": 2.1, "to": 4.0, "subject": "object", "point": [0.55, 0.52], "reference": 2.5}
```
Options: `subject` (`"object"` with `point` or `box`; the person by default), `scale` (1.08), `rotation` (−4 degrees), `border` (1 = thickness), `color` (of the border, white).

Can be combined with any other effect in the same plan (see EDITOR.md).
