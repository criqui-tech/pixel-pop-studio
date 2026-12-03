---
name: echo
description: "Leaves a trail or echo of the person or a moving object: copies that fade out behind it. Use it with /echo and the video, or when someone asks for a trail, echo, or motion effect. Content is Spanish by default."
---

# /echo

Behind the person (or the object) remain transparent copies of the previous frames that fade out, like a motion trail.

## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Warnings starting with `WARN_` are informational (the engine falls back automatically).
2. Read `~/.pixelpop/engine/EDITOR.md` and follow its flow: video, moments, plan, control stills, render. Read the brand style from `.pixelpop/design-system.md` in the project (see EDITOR.md "Style").

## When to use it
- On a fast movement (a spin, a jump, a gesture, a product passing by), 1 to 3 s. Without movement it is not noticeable.

## Layer
```json
{"effect": "echo", "from": 3.0, "to": 4.8, "copies": 4, "spacing": 3}
```
Options: `copies` (4; 1 to 8), `spacing` (frames between copies, 3), `color` (optional, color glow on the trail), `subject` (`"object"` with `point` or `box`; the person by default).

Can be combined with any other effect in the same plan (see EDITOR.md).
