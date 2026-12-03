---
name: replace-bg
description: Cuts out the person and gives them another background (a photo, a video or a color) without a green screen. Use it with /replace-bg and a video, or when someone asks to change the background, remove the background or put another background.
---

# /replace-bg

Cuts out the person and replaces the background with a photo, a video or a flat color, without a green screen. It eases in and out.

## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Warnings starting with `WARN_` are informational (the engine falls back automatically).
2. Read `~/.pixelpop/engine/EDITOR.md` and follow its flow: video, moments, plan, control stills, render. Read the brand style from `.pixelpop/design-system.md` in the project (see EDITOR.md "Style").

## When to use it
- Ask the person for the background (photo or video) or a color. If they don't have one, suggest a color from their brand.
- It works better with the person alone, still and well lit. What they hold in their hands may look cut off.
- It can go over the whole video or a section.

## Layer
```json
{"effect": "replace-bg", "from": 10.4, "to": 14.2, "background_file": "background.jpg"}
```
Options: `background_file` (photo or video; path relative to the plan or absolute) or `color` (hex), `blur` (px to blur the new background), `transition` (0.35 s). `subject`: `"object"` to cut out an object (a plate, a product, a drink) instead of the person: the hands and everything else stay out. Mark the object with `"point": [x, y]` or `"box": [x0, y0, x1, y1]` (0 to 1) at second `reference` and the engine tracks it with SAM 2.1 (see "Objects" in EDITOR.md). Takes longer.

Can be combined with any other effect in the pack in the same plan (see EDITOR.md).
