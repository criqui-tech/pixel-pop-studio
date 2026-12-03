---
name: zoom-transition
description: "Zoom transition: the camera rushes into the image up to the cut and comes out opening up, like passing through the screen. Use it with /zoom-transition and a video, or when someone asks for a zoom transition or a pass-through zoom."
---

# /zoom-transition

Zoom transition: it rushes into the image up to the point of change and comes out opening up, with motion blur. It gives a feeling of "moving on to something else".

## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Warnings starting with `WARN_` are informational (the engine falls back automatically).
2. Read `~/.pixelpop/engine/EDITOR.md` and follow its flow: video, moments, plan, control stills, render. Read the brand style from `.pixelpop/design-system.md` in the project (see EDITOR.md "Style").

## When to use it
- Put it on a change of topic or scene: `from` = 0.3 s before the change, `to` = 0.3 s after (0.5 to 0.8 s in total).

## Layer
```json
{"effect": "zoom-transition", "from": 9.7, "to": 10.3, "zoom": 2.2}
```
Options: `zoom` (2.2; from 1.6 to 3).

Can be combined with any other effect in the pack in the same plan (see EDITOR.md).
