---
name: stabilize
description: "Stabilizes a video shot handheld with a phone: removes the shake and leaves a smooth camera movement, with a minimal zoom so no edges show. Use it with /stabilize and a video, or when someone asks to stabilize, remove the shake or make it move less."
---

# /stabilize

Removes the shake from a handheld video and leaves the camera smooth, like with a gimbal. It does a minimal zoom (15 % max) so no edges show.

## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Warnings starting with `WARN_` are informational (the engine falls back automatically).
2. Read `~/.pixelpop/engine/EDITOR.md` and follow its flow: video, moments, plan, control stills, render. Read the brand style from `.pixelpop/design-system.md` in the project (see EDITOR.md "Style").

## When to use it
- Normally over the whole video (`from` 0, `to` = duration). It goes before everything else.
- It works better with hand shake than with very fast walking or sharp turns: in those cases use `"strength": "light"`.

## Layer
```json
{"effect": "stabilize", "from": 0, "to": 15.0, "strength": "medium"}
```
Options: `strength` (`"light"`, `"medium"` by default or `"strong"` for an almost static camera; also a number from 0.5 to 3).

Can be combined with any other effect in the pack in the same plan (see EDITOR.md).
