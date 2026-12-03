---
name: grain
description: Adds film grain to the video to give it an analog or cinema texture. Use it with /grain and a video, or when someone asks for grain, film texture, an analog or filmic look.
---

# /grain

Film grain: a fine texture that moves every frame and gives an analog or cinema look. It looks great with the `look` cinema or vintage.

## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Warnings starting with `WARN_` are informational (the engine falls back automatically).
2. Read `~/.pixelpop/engine/EDITOR.md` and follow its flow: video, moments, plan, control stills, render. Read the brand style from `.pixelpop/design-system.md` in the project (see EDITOR.md "Style").

## When to use it
- It normally goes over the whole video. If the person wants only a part, put it on that section.

## Layer
```json
{"effect": "grain", "from": 0, "to": 30.5, "intensity": 1}
```
Options: `intensity` (1; from 0.5 subtle to 2 strong).

Can be combined with any other effect in the pack in the same plan (see EDITOR.md).
