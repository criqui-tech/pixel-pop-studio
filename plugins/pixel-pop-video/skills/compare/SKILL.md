---
name: compare
description: Shows a two-column comparison (A vs B, them vs us, before vs now) with checkmarks and crosses that appear point by point. Use it with /compare and a video, or when someone asks to compare, versus, vs, differences or why to choose a product. On-screen text is Spanish by default.
---

# /compare

Two-column comparison with a "VS" stamp: the points appear one by one, with green checkmarks on the winning side and red crosses on the other.

## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Warnings starting with `WARN_` are informational (the engine falls back automatically).
2. Read `~/.pixelpop/engine/EDITOR.md` and follow its flow: video, moments, plan, control stills, render. Read the brand style from `.pixelpop/design-system.md` in the project (see EDITOR.md "Style").

## When to use it
- Use it when the person compares two options ("la mayoría hace X, nosotros Y", "barato vs original", "Messenger vs Business").
- 4 points max per side, 2 to 4 words each. Put the points that face each other on the same row.
- It lasts 4 to 7 s so there's time to read.

## Layer
```json
{"effect": "compare", "from": 8.2, "to": 12.6, "left": {"title": "Otros", "points": ["Envío en 8 días", "Sin garantía"]}, "right": {"title": "Nosotros", "points": ["Envío en 24 h", "Garantía de 1 año"]}, "winner": "right"}
```
Options: `left` and `right` (`title` + `points`), `winner`: `"right"` (default), `"left"` or `"none"`, `y`.
Colors and fonts come from the plan `style` (see EDITOR.md).

Can be combined with any other effect in the pack in the same plan (see EDITOR.md).
