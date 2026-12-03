---
name: name-tag
description: "Name and role card (lower third for vertical videos) for whoever is speaking, with an optional @handle. Use it with /name-tag and a video, or when someone asks for it."
---

# /name-tag

Name and role card (lower third for vertical videos) for whoever is speaking, with an optional @handle.

## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; shared with `pixel-pop-video`; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Lines starting with `WARN_` are informational.
2. Read `~/.pixelpop/engine/TYPE.md` and follow its flow: brand, video, moments, plan, control stills, render. Fonts and colors come from the project's `.pixelpop/design-system.md` (TYPE.md "Brand first").

## When to use it
- When the person first appears, or the first time an interviewee speaks: 3–4 s.
- Name, role and handle only as the person writes them (never guess spellings). The brand handle can come from `.pixelpop/config.json`.

## Layer
```json
{"effect": "name-tag", "from": 1.0, "to": 4.5, "name": "Ana Gómez", "role": "Fundadora", "handle": "@marca"}
```
Options: `name`, `role`, `handle`, `y` (0 to 1). For horizontal long videos `/lower-third` (pixel-pop-video) has more looks.

Can be combined with any other text of this plugin, and with `pixel-pop-video` effects, in the same plan (see TYPE.md).
