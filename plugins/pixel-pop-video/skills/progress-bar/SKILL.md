---
name: progress-bar
description: "Adds a thin progress bar that fills during the video (or a section), with optional step markers — ideal for tutorials and long videos. Use it with /progress-bar, or when someone asks for a progress bar, a timer bar or to show how much is left."
---

# /progress-bar



## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Warnings starting with `WARN_` are informational (the engine falls back automatically).
2. Read `~/.pixelpop/engine/EDITOR.md` and follow its flow. Read the brand style from `.pixelpop/design-system.md` in the project (see EDITOR.md "Style").

## Layer
```json
{"effect": "progress-bar", "from": 0, "to": 58.0, "position": "top", "markers": [12.4, 30.1, 45.0]}
```
Options: `position` (`top`/`bottom`), `height` (px, 10), `markers` (seconds where each step/chapter starts). Color = brand accent.
