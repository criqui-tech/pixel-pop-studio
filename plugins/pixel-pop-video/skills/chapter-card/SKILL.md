---
name: chapter-card
description: "Adds a chapter or section card ('01 · The problem') full screen or as a band over the video, to structure long videos. Use it with /chapter-card, or when someone asks for chapters, sections, separators or to split a long video into parts."
---

# /chapter-card



## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Warnings starting with `WARN_` are informational (the engine falls back automatically).
2. Read `~/.pixelpop/engine/EDITOR.md` and follow its flow. Read the brand style from `.pixelpop/design-system.md` in the project (see EDITOR.md "Style").

## When
- Every section of a long video (YouTube, tutorials, webinars). 1–1.5 s. Match the titles to the script sections and to YouTube chapters in the description.

## Layer
```json
{"effect": "chapter-card", "from": 42.0, "to": 43.3, "number": "2", "title": "La solución", "subtitle": "3 pasos", "mode": "band"}
```
Options: `number`, `title`, `subtitle`, `mode` (`full` = full screen over a brand background, `band` = a strip over the video).
