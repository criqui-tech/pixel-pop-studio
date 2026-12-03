---
name: callouts
description: Adds labels that point at parts or ingredients of a product or dish in a video, one by one, with a dot and a line. Use it with /callouts and a video, or when someone asks to point out ingredients, parts of a product, components or details. On-screen text is Spanish by default.
---

# /callouts

Labels with a dot and a line that point at parts of a product or ingredients of a dish, appearing one by one. For food, cosmetics, tech or a setup.

## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Warnings starting with `WARN_` are informational (the engine falls back automatically).
2. Read `~/.pixelpop/engine/EDITOR.md` and follow its flow: video, moments, plan, control stills, render. Read the brand style from `.pixelpop/design-system.md` in the project (see EDITOR.md "Style").

## When to use it
- Look at a control still to locate each part: `x` and `y` from 0 to 1 (0,0 is the top left).
- Each point can have `at` (the second it is named); otherwise they appear one after another.
- 5 points max, texts of 1 to 3 words. Use the ingredients the person says or writes. If they ask you to identify them in the video, include only the ones clearly visible and show them in the plan so they can confirm.
- **Tracking** (the object moves, or the person asks for "tracking" / "make them follow the dish"): `"track": true`. Give the `x` and `y` of each point at the `reference` second (look at the control still of that second) and the engine follows them frame by frame. For steadier tracking (the dish turns, a hand comes in), add `"object": {"box": [x0, y0, x1, y1]}` with the box of the dish or product at that same second: the points are then tracked only over the object (SAM 2.1).
- Labels go out toward their own corner (top/bottom, left/right depending on where each point is) so they don't overlap. 4 points spread over the object look better than 5 crowded together.

## Layer
```json
{"effect": "callouts", "from": 17.5, "to": 21.0, "title": "Bowl de açaí", "points": [{"text": "Granola", "x": 0.4, "y": 0.6, "at": 17.8}, {"text": "Fresas", "x": 0.6, "y": 0.55, "at": 18.6}]}
```
Options: `title` (optional), `points` (`text`, `x`, `y`, optional `at`, `side` (`left`/`right`) and `above` (true/false) to force where the label goes), `track` (true = tracking), `reference` (the second at which `x` and `y` are valid; default `from`), `object` (`point` or `box` of the dish or product for tracking).

Can be combined with any other effect in the pack in the same plan (see EDITOR.md).
