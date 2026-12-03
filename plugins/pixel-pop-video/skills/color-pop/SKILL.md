---
name: color-pop
description: Keeps the person in color and turns the background black and white during a section of the video, without a green screen. Use it with /color-pop and a video, or when someone asks to highlight the person, selective color or a black-and-white background.
---

# /color-pop

The person stays in color and the background turns black and white. It serves to underline an important moment or an emotional before and after. It cuts out the person by itself, without a green screen.

## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Warnings starting with `WARN_` are informational (the engine falls back automatically).
2. Read `~/.pixelpop/engine/EDITOR.md` and follow its flow: video, moments, plan, control stills, render. Read the brand style from `.pixelpop/design-system.md` in the project (see EDITOR.md "Style").

## When to use it
- Use it on a key phrase or a turning point, 2 to 6 s. It eases in and out.
- It works better if the person isn't holding big things (what they hold may end up gray or half-colored).

## Layer
```json
{"effect": "color-pop", "from": 4.8, "to": 8.1}
```
Options: `transition` (0.35 s in and out). `subject`: `"object"` to cut out an object (a plate, a product, a drink) instead of the person: the hands and everything else stay out. Mark the object with `"point": [x, y]` or `"box": [x0, y0, x1, y1]` (0 to 1) at second `reference` and the engine tracks it with SAM 2.1 (see "Objects" in EDITOR.md). Takes longer.

Can be combined with any other effect in the pack in the same plan (see EDITOR.md).
