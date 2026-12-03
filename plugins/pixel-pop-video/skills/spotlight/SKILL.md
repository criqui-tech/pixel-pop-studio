---
name: spotlight
description: Darkens everything except an object or a person, like a spotlight that follows it, to direct attention. Use it with /spotlight and the video, or when someone asks to highlight something, a spotlight, or darken the rest. Content is Spanish by default.
---

# /spotlight

The whole frame darkens except the object (or the person), which stays lit with a soft glow and is followed while it moves.

## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Warnings starting with `WARN_` are informational (the engine falls back automatically).
2. Read `~/.pixelpop/engine/EDITOR.md` and follow its flow: video, moments, plan, control stills, render. Read the brand style from `.pixelpop/design-system.md` in the project (see EDITOR.md "Style").

## When to use it
- When a product or a detail is presented and you want everyone to look there, 2 to 5 s.
- For the person nothing needs marking: without `point` or `box` it highlights the person.

## Mark the object
Follow the "Objects" section of EDITOR.md: pick a `reference` second where it is clearly visible, extract that frame in the output format, look at it and mark the object with `"point": [x, y]` (center) or `"box": [x0, y0, x1, y1]`, from 0 to 1. If something leaks into the control stills (a hand), add `"negatives": [[x, y]]`. The engine tracks it on its own with SAM 2.1.

## Layer
```json
{"effect": "spotlight", "from": 1.0, "to": 4.5, "subject": "object", "box": [0.40, 0.30, 0.75, 0.78], "reference": 2.0}
```
Options: `subject` (`"object"` with `point` or `box`; the person by default), `reference`, `darkness` (0.65; 0.3 to 0.9), `blur` (px, optional, also blurs the rest), `transition` (0.3 s).

Can be combined with any other effect in the same plan (see EDITOR.md).
