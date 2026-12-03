---
name: glass-widgets
description: Places frosted-glass cards with data (numbers, progress, mini charts) floating around the person. Use it with /glass-widgets and the video, or when someone asks for widgets, glass cards, glassmorphism or showing metrics around the person. Content is Spanish by default.
---

# /glass-widgets

Up to 4 frosted-glass cards that float around the person, each with one data point: a big **number**, **progress** with a bar or a bar **mini chart**. They never cover the face.

## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Warnings starting with `WARN_` are informational (the engine falls back automatically).
2. Read `~/.pixelpop/engine/EDITOR.md` and follow its flow: video, moments, plan, control stills, render. Read the brand style from `.pixelpop/design-system.md` in the project (see EDITOR.md "Style").

## When to use it
- Use them when the person talks about several metrics at once (sales, goal, followers, week).
- Data only if the person says it or writes it. Short titles (2 or 3 words). Lasts 3 to 5 s.

## Layer
```json
{"effect": "glass-widgets", "from": 16.2, "to": 20.0, "widgets": [{"title": "Ventas hoy", "value": "$2,4M", "detail": "+18% vs ayer"}, {"title": "Meta mensual", "progress": 72}, {"title": "Esta semana", "data": [3, 5, 4, 7, 6, 9]}]}
```
Options: `widgets` (up to 4): `title` + one of `value` (with optional `detail`), `progress` (0 to 100) or `data` (list of numbers). Each widget may also set `type` (`number`, `progress` or `chart`); otherwise it is inferred.
Colors and fonts come from the plan's `style`, filled from the project's `.pixelpop/design-system.md` (see EDITOR.md "Style").

Can be combined with any other effect in the same plan (see EDITOR.md).
