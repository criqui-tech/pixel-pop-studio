---
name: lower-third
description: "Adds a lower third with a name and role (or a topic) that slides in from the side, in the brand's colors and fonts, without covering the face. Use it with /lower-third, or when someone asks to show a name, title, guest, speaker or topic label on the video."
---

# /lower-third



## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Warnings starting with `WARN_` are informational (the engine falls back automatically).
2. Read `~/.pixelpop/engine/EDITOR.md` and follow its flow. Read the brand style from `.pixelpop/design-system.md` in the project (see EDITOR.md "Style").

## When
- The first time each speaker appears (2.5–4 s), or to label a topic. Not in the first 2 s if the hook needs the screen.

## Layer
```json
{"effect": "lower-third", "from": 1.2, "to": 4.0, "title": "Ana Pérez", "subtitle": "Fundadora de Marca", "side": "left", "look": "bar"}
```
Options: `title`, `subtitle`, `side` (`left`/`right`), `look` (`bar`, `pill`, `minimal`), `y` (0–1 to force the height). Names and roles exactly as the person writes them.
