---
name: zoom-out
description: "Zoom out effect: the video starts close on the face and the shot opens up to reveal. Use it with /zoom-out and a video, or when someone asks to pull back, open the shot or reveal."
---

# /zoom-out

The shot starts close and opens up. It serves to reveal something (a product, the place, a result) or to start a video with intrigue.

## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Warnings starting with `WARN_` are informational (the engine falls back automatically).
2. Read `~/.pixelpop/engine/EDITOR.md` and follow its flow: video, moments, plan, control stills, render. Read the brand style from `.pixelpop/design-system.md` in the project (see EDITOR.md "Style").

## When to use it
- Use it at the start of the video or when the person says "mira", "esto es", "así quedó".
- It lasts 1.5 to 3 s.

## Layer
```json
{"effect": "zoom-out", "from": 0, "to": 2.4, "zoom": 1.45}
```
Options: `zoom` (1.45; from 1.2 to 1.8).

Can be combined with any other effect in the pack in the same plan (see EDITOR.md).
