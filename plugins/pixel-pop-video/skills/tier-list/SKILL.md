---
name: tier-list
description: Shows an animated tier list (S, A, B, C…) where each item drops into its tier right when the person names it in the video. Use it with /tier-list and the video, or when someone asks for a tier list, a ranking by tiers or to rank tools, products or ideas. Content is Spanish by default.
---

# /tier-list

A tier list board (S, A, B, C) in the bottom half: each item drops into its tier right when it is named, with a bounce and a sound.

## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Warnings starting with `WARN_` are informational (the engine falls back automatically).
2. Read `~/.pixelpop/engine/EDITOR.md` and follow its flow: video, moments, plan, control stills, render. Read the brand style from `.pixelpop/design-system.md` in the project (see EDITOR.md "Style").

## When to use it
- Transcribe and find what is ranked and which tier each thing goes in ("esta va en S", "para mí es top", "la peor").
- Each item with `at` = the second it is said. If other tiers are mentioned (D, F, "Dios"), use them in `tiers`.
- Show the person the item · tier · second table to approve before rendering. Max 6 items per tier.

## Layer
```json
{"effect": "tier-list", "from": 10.6, "to": 16.0, "title": "TIER LIST · IA", "items": [{"text": "ChatGPT", "tier": "S", "at": 11.6}, {"text": "Canva", "tier": "A", "at": 13.4}]}
```
Options: `title`, `items` (`text`, `tier`, `at`), `tiers` (default ["S","A","B","C"], or with colors `{label, color}`), `background` (`opaque` = the board takes the whole bottom half, like a split screen).
Colors and fonts come from the plan's `style`, filled from the project's `.pixelpop/design-system.md` (see EDITOR.md "Style").

Can be combined with any other effect in the same plan (see EDITOR.md).
