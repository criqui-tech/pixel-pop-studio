---
name: glitch
description: "Glitch or digital-failure effect on a short section of the video: the colors split and the image jumps in strips. Use it with /glitch and a video, or when someone asks for a glitch, digital failure, error or distortion."
---

# /glitch

Digital failure in bursts: the colors split and the image jumps in strips. It serves to underline an error, a problem, something tech-related or as a transition.

## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Warnings starting with `WARN_` are informational (the engine falls back automatically).
2. Read `~/.pixelpop/engine/EDITOR.md` and follow its flow: video, moments, plan, control stills, render. Read the brand style from `.pixelpop/design-system.md` in the project (see EDITOR.md "Style").

## When to use it
- Look for words like "error", "problema", "falla", "hackeo", "virus", "inteligencia artificial" or a sudden change.
- It lasts 0.3 to 0.8 s: longer gets tiring.

## Layer
```json
{"effect": "glitch", "from": 13.5, "to": 14.0, "intensity": 1}
```
Options: `intensity` (1; from 0.5 to 2).

Can be combined with any other effect in the pack in the same plan (see EDITOR.md).
