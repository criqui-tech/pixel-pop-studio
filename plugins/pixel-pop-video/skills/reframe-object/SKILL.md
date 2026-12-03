---
name: reframe-object
description: Turns a horizontal video into a 9:16 vertical one by following an object (a product, a dish, a pet) instead of the face. Use it with /reframe-object and the video, or when someone asks to go vertical following the product or an object. Content is Spanish by default.
---

# /reframe-object

Converts a horizontal video to vertical and the camera follows the marked object with a smooth movement.

## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Warnings starting with `WARN_` are informational (the engine falls back automatically).
2. Read `~/.pixelpop/engine/EDITOR.md` and follow its flow: video, moments, plan, control stills, render. Read the brand style from `.pixelpop/design-system.md` in the project (see EDITOR.md "Style").

## When to use it
- Over the whole video (`from` 0, `to` = duration) when what matters is an object, not a face.
- If a face matters in one part, use `reframe` in that range and `reframe-object` in the other.

## Mark the object
Follow the "Objects" section of EDITOR.md: pick a `reference` second where it is clearly visible, extract that frame in the output format, look at it and mark the object with `"point": [x, y]` (center) or `"box": [x0, y0, x1, y1]`, from 0 to 1. If something leaks into the control stills (a hand), add `"negatives": [[x, y]]`. The engine tracks it on its own with SAM 2.1.

## Layer
```json
{"effect": "reframe-object", "from": 0, "to": 12.0, "box": [0.38, 0.30, 0.66, 0.85], "reference": 2.0}
```
Options: `point` or `box` of the object, `reference`, `position` (0.5 = object centered), `smoothing` (0.6 s; higher = calmer camera). Output is vertical 1080×1920.

Can be combined with any other effect in the same plan (see EDITOR.md).
