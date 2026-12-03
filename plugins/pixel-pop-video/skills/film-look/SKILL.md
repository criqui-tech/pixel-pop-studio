---
name: film-look
description: "Gives the video a complete film look: cinema color, halation on the highlights, slight image weave, grain, vignette and black bars. Use it with /film-look and a video, or when someone asks for it to look cinematic, a film look, analog or movie-like."
---

# /film-look

Complete film look in a single effect: cinema color (cool shadows, warm highlights, soft blacks), reddish halation on the highlights, a very slight projector-like weave, grain, vignette and black bars at the top and bottom.

## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Warnings starting with `WARN_` are informational (the engine falls back automatically).
2. Read `~/.pixelpop/engine/EDITOR.md` and follow its flow: video, moments, plan, control stills, render. Read the brand style from `.pixelpop/design-system.md` in the project (see EDITOR.md "Style").

## When to use it
- It can go over the whole video or a section (a memory, a story). It eases in and out.
- Don't combine it with `look` or `grain` on the same section: it already includes them.
- If the video has important texts at the top or bottom, use `"bars": false` so they aren't covered.

## Layer
```json
{"effect": "film-look", "from": 0, "to": 45.2, "intensity": 1}
```
Options: `intensity` (1; from 0.4 to 1), `bars` (true), `transition` (0.4 s).

Can be combined with any other effect in the pack in the same plan (see EDITOR.md).
