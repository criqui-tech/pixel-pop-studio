---
name: speed-up
description: Speeds up a section of the video (x2, x4…) to go quickly through a long part, like a time-lapse. Use it with /speed-up and a video, or when someone asks to speed up, fast forward or a timelapse.
---

# /speed-up

Speeds up a section to go quickly through something long: a process, a before and after, a preparation. Optionally shows an "x2" label.

## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Warnings starting with `WARN_` are informational (the engine falls back automatically).
2. Read `~/.pixelpop/engine/EDITOR.md` and follow its flow: video, moments, plan, control stills, render. Read the brand style from `.pixelpop/design-system.md` in the project (see EDITOR.md "Style").

## When to use it
- Use it on parts without important voice (processes, assembly, preparation).
- If there is voice, the voice speeds up too; suggest `"audio": "silent"` if it isn't needed.

Times (`from`, `to`) are always in the original video's time, as they come out of the transcript: the engine adjusts them itself when the video changes duration.

## Layer
```json
{"effect": "speed-up", "from": 10.1, "to": 13.0, "speed": 2, "label": "x2"}
```
Options: `speed` (2; from 1.25 to 8), `audio`: `"fast"` (default) or `"silent"`, `label` (optional text like "x4").

Can be combined with any other effect in the pack in the same plan (see EDITOR.md).
