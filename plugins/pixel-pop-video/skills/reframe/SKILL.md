---
name: reframe
description: Converts a horizontal video into vertical 9:16 automatically following the face. Use it with /reframe and a video, or when someone asks to turn a horizontal video into vertical or Reels format.
---

# /reframe

Turns a horizontal video into vertical (9:16) and moves the framing so the face always stays centered, like a camera operator following the person.

## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Warnings starting with `WARN_` are informational (the engine falls back automatically).
2. Read `~/.pixelpop/engine/EDITOR.md` and follow its flow: video, moments, plan, control stills, render. Read the brand style from `.pixelpop/design-system.md` in the project (see EDITOR.md "Style").

## When to use it
- It goes over the whole video: `from` 0 and `to` = video duration.
- If the video is already vertical, tell them it isn't needed.
- If there are several people, it follows the largest face.

## Layer
```json
{"effect": "reframe", "from": 0, "to": 45.2}
```
Options: `position` (0.5 = face centered; 0.4 a bit to the left), `smoothing` (0.6 s; higher = calmer movement).

Can be combined with any other effect in the pack in the same plan (see EDITOR.md).
