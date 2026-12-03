---
name: color-auto
description: Automatically corrects the exposure and white balance of a dark, yellowish or bluish video. Use it with /color-auto and a video, or when someone asks to correct the color, fix the light, make it brighter or remove the yellow cast.
---

# /color-auto

Corrects only exposure and white balance: it measures the video's color and adjusts it gently (it only corrects when really needed). It combines well with `look`.

## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Warnings starting with `WARN_` are informational (the engine falls back automatically).
2. Read `~/.pixelpop/engine/EDITOR.md` and follow its flow: video, moments, plan, control stills, render. Read the brand style from `.pixelpop/design-system.md` in the project (see EDITOR.md "Style").

## When to use it
- It normally goes over the whole video: `from` 0, `to` = duration, `"transition": 0`.
- If the video already looks good, the effect barely changes anything (on purpose). If the person wants more, raise `intensity` or combine with a `look`.

## Layer
```json
{"effect": "color-auto", "from": 0, "to": 30.5, "transition": 0}
```
Options: `intensity` (1; from 0.3 to 1), `transition` (0.3 s).

Can be combined with any other effect in the pack in the same plan (see EDITOR.md).
