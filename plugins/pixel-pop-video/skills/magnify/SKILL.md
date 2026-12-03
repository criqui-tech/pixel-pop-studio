---
name: magnify
description: Places a magnifying glass that enlarges an object in the video (a product detail, a label, an ingredient) and follows it even if it moves. Use it with /magnify and the video, or when someone asks to magnify, zoom into a detail or show something up close. Content is Spanish by default.
---

# /magnify

A circle with the enlarged detail appears next to the object, joined by a line, and follows it while it moves. Ideal to show textures, labels, seams or small details.

## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Warnings starting with `WARN_` are informational (the engine falls back automatically).
2. Read `~/.pixelpop/engine/EDITOR.md` and follow its flow: video, moments, plan, control stills, render. Read the brand style from `.pixelpop/design-system.md` in the project (see EDITOR.md "Style").

## When to use it
- When the person talks about a small detail ("mira la costura", "fíjate en la etiqueta"), 2 to 5 s.
- Mark the exact detail (not the whole product) so the magnifier enlarges what matters.

## Mark the object
Follow the "Objects" section of EDITOR.md: pick a `reference` second where it is clearly visible, extract that frame in the output format, look at it and mark the object with `"point": [x, y]` (center) or `"box": [x0, y0, x1, y1]`, from 0 to 1. If something leaks into the control stills (a hand), add `"negatives": [[x, y]]`. The engine tracks it on its own with SAM 2.1.

## Layer
```json
{"effect": "magnify", "from": 2.0, "to": 5.5, "point": [0.58, 0.46], "reference": 3.0, "text": "Costura reforzada"}
```
Options: `point` or `box` (the detail), `reference`, `zoom` (2.4), `size` (0.2 = circle radius relative to the short side), `side` (`left`/`right`), `above` (false = below), `text` (optional, under the magnifier), `color` (of the dot). Don't combine it with camera zooms in the same range.

Can be combined with any other effect in the same plan (see EDITOR.md).
