---
name: poll
description: "Poll-style card with 2–4 options that invites comments, with optional animated percentages and a tap on one option. Use it with /poll and a video, or when someone asks for it."
---

# /poll

Poll-style card with 2–4 options that invites comments, with optional animated percentages and a tap on one option.

## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; shared with `pixel-pop-video`; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Lines starting with `WARN_` are informational.
2. Read `~/.pixelpop/engine/TYPE.md` and follow its flow: brand, video, moments, plan, control stills, render. Fonts and colors come from the project's `.pixelpop/design-system.md` (TYPE.md "Brand first").

## When to use it
- Near the end, as a comment CTA (one CTA per piece). The question follows the brand voice and must be easy to answer (never a yes/no dead end).
- `percentages` and `chosen` only if the person gives them or for an obviously illustrative poll they approve.

## Layer
```json
{"effect": "poll", "from": 38.0, "to": 41.3, "question": "¿Cuál pruebas primero?", "options": ["Sérum", "Crema"]}
```
Options: `question`, `options` (2–4), `percentages` (same count as options), `chosen` (option index that gets tapped), `color`, `font`, `position`/`y`.

Can be combined with any other text of this plugin, and with `pixel-pop-video` effects, in the same plan (see TYPE.md).
