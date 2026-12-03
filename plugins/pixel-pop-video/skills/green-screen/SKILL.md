---
name: green-screen
description: "Keys out a green (or blue) screen from the video with a color key and places another background: a photo, a video or a color, or leaves it transparent. Use it with /green-screen and the video, or when someone asks for chroma key, remove the green, or green background. Content is Spanish by default."
---

# /green-screen

Detects the color of the cloth on its own (green or blue), removes it with soft edges, cleans the green spill from skin and clothes and places the chosen background.

## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Warnings starting with `WARN_` are informational (the engine falls back automatically).
2. Read `~/.pixelpop/engine/EDITOR.md` and follow its flow: video, moments, plan, control stills, render. Read the brand style from `.pixelpop/design-system.md` in the project (see EDITOR.md "Style").

## When to use it
- Only if the video was shot with a green (or blue) cloth or wall. If there is no green screen, use `/replace-bg` (cuts out the person without a cloth).
- Over the whole video or over the range with the cloth.

## Layer
```json
{"effect": "green-screen", "from": 0, "to": 12.0, "background_file": "office.jpg"}
```
Options: `background_file` (photo or video) or `color` (hex); with neither, the video comes out with transparency like `/remove-bg`. `key_color` (hex of the cloth's green, if automatic detection fails), `blur` (px for the new background), `transition`.

Can be combined with any other effect in the same plan (see EDITOR.md).
