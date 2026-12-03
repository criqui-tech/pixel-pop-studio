---
name: data-chart
description: Shows an animated chart with real data (bars, line or donut) that grows while the results are discussed. Use it with /data-chart and the video, or when someone asks for a chart, statistics, results, growth or percentages on screen. Content is Spanish by default.
---

# /data-chart

Animated chart on a card: **bars** that grow, a **line** that draws itself or a **donut** that fills, with the values counting up. It highlights the most important data point.

## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Warnings starting with `WARN_` are informational (the engine falls back automatically).
2. Read `~/.pixelpop/engine/EDITOR.md` and follow its flow: video, moments, plan, control stills, render. Read the brand style from `.pixelpop/design-system.md` in the project (see EDITOR.md "Style").

## When to use it
- Use it when the person talks about results, growth, sales, followers or percentages.
- Data only if the person says it or writes it; never invent it. Max 6 bars or points and 5 donut slices.
- Bars to compare, line to show evolution over time, donut to show parts of a whole.
- Lasts 3.5 to 6 s.

## Layer
```json
{"effect": "data-chart", "from": 2.2, "to": 6.2, "type": "bars", "title": "Seguidores por mes", "suffix": "K", "data": [{"label": "Ene", "value": 120}, {"label": "Abr", "value": 410}]}
```
Options: `type` (`bars`, `line`, `donut`), `title`, `data` (`label` + `value`), `prefix` ("$"), `suffix` ("K", "%"), `decimals`, `highlight` (index; the largest by default), `source` (where the data comes from, shown under the chart), `y`.
Colors and fonts come from the plan's `style`, filled from the project's `.pixelpop/design-system.md` (see EDITOR.md "Style").

Can be combined with any other effect in the same plan (see EDITOR.md).
