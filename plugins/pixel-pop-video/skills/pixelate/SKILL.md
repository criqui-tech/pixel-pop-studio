---
name: pixelate
description: Pixelates or blurs something that should not be seen in the video (a document, a license plate, a screen, a face, a logo) and follows it even if it moves. Use it with /pixelate and the video, or when someone asks to pixelate, censor, cover or blur something. Content is Spanish by default.
---

# /pixelate

Covers a document, a license plate, a screen, private data or a face with pixels (or blur), and follows it frame by frame even if the camera or the object move.

## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Warnings starting with `WARN_` are informational (the engine falls back automatically).
2. Read `~/.pixelpop/engine/EDITOR.md` and follow its flow: video, moments, plan, control stills, render. Read the brand style from `.pixelpop/design-system.md` in the project (see EDITOR.md "Style").

## When to use it
- Over the whole range where what must be covered is visible (if it appears from the start, `from` 0). Leave half a second of margin before and after.
- For private data use `"shape": "box"`: it covers a rectangle with margin around it and lets no edges peek out.

## Mark the object
Follow the "Objects" section of EDITOR.md: pick a `reference` second where it is clearly visible, extract that frame in the output format, look at it and mark the object with `"point": [x, y]` (center) or `"box": [x0, y0, x1, y1]`, from 0 to 1. If something leaks into the control stills (a hand), add `"negatives": [[x, y]]`. The engine tracks it on its own with SAM 2.1.

## Layer
```json
{"effect": "pixelate", "from": 0, "to": 4.0, "box": [0.30, 0.25, 0.72, 0.80], "reference": 1.5, "shape": "box"}
```
Options: `point` or `box` (what gets covered), `negatives`, `reference` (second they apply to), `style` (`"pixels"` by default or `"blur"`), `size` (pixel size, 24; bigger = more covered), `shape` (`"mask"`, the silhouette, or `"box"`, a rectangle with margin), `objects` (several things at once). Without SAM installed it covers the fixed box (does not follow it).

Can be combined with any other effect in the same plan (see EDITOR.md).
