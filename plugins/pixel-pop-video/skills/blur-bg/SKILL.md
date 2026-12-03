---
name: blur-bg
description: Blurs the video's background and keeps the person sharp, like a phone's portrait mode, without a green screen. Use it with /blur-bg and a video, or when someone asks to blur the background, a portrait effect or bokeh.
---

# /blur-bg

Blurs the background and keeps the person sharp, like a phone's portrait mode. It keeps the background from distracting or gives a more professional look.

## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Warnings starting with `WARN_` are informational (the engine falls back automatically).
2. Read `~/.pixelpop/engine/EDITOR.md` and follow its flow: video, moments, plan, control stills, render. Read the brand style from `.pixelpop/design-system.md` in the project (see EDITOR.md "Style").

## When to use it
- It can go over the whole video or a section (it eases in and out).
- It works better with the person still: hands moving very fast may look a bit blurry.

## Layer
```json
{"effect": "blur-bg", "from": 0, "to": 30.5, "blur": 12}
```
Options: `blur` (12 px; from 6 to 24), `transition` (0.4 s). `subject`: `"object"` to cut out an object (a plate, a product, a drink) instead of the person: the hands and everything else stay out. Mark the object with `"point": [x, y]` or `"box": [x0, y0, x1, y1]` (0 to 1) at second `reference` and the engine tracks it with SAM 2.1 (see "Objects" in EDITOR.md). Takes longer.

Can be combined with any other effect in the pack in the same plan (see EDITOR.md).
