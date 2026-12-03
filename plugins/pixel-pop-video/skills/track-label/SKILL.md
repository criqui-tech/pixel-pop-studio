---
name: track-label
description: Places a label with a name (and a short fact) attached to an object in the video by a line, and the label follows it when it moves. Use it with /track-label and the video, or when someone asks for a label that follows the product or to point at something that moves. Content is Spanish by default.
---

# /track-label

A label with the object's name and a short fact, joined by a line and a dot, that moves stuck to the object (tracking).

## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Warnings starting with `WARN_` are informational (the engine falls back automatically).
2. Read `~/.pixelpop/engine/EDITOR.md` and follow its flow: video, moments, plan, control stills, render. Read the brand style from `.pixelpop/design-system.md` in the project (see EDITOR.md "Style").

## When to use it
- When a product is shown or moved and named ("este es el sérum…"), 2 to 5 s.
- The text is said by the person in the video or written by them: never invent prices or features.

## Mark the object
Follow the "Objects" section of EDITOR.md: pick a `reference` second where it is clearly visible, extract that frame in the output format, look at it and mark the object with `"point": [x, y]` (center) or `"box": [x0, y0, x1, y1]`, from 0 to 1. If something leaks into the control stills (a hand), add `"negatives": [[x, y]]`. The engine tracks it on its own with SAM 2.1.

## Layer
```json
{"effect": "track-label", "from": 1.2, "to": 4.6, "text": "Sérum vitamina C", "subtext": "30 ml", "box": [0.42, 0.30, 0.62, 0.70], "reference": 2.0}
```
Options: `text`, `subtext` (optional), `point` or `box` of the object, `reference`, `above` (false = the label goes below the object).
Colors and fonts come from the plan's `style`, filled from the project's `.pixelpop/design-system.md` (see EDITOR.md "Style").

Can be combined with any other effect in the same plan (see EDITOR.md).
