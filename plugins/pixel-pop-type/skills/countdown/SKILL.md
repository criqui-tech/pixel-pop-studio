---
name: countdown
description: "A 3-2-1 countdown with a ring, or a live offer clock (HH:MM:SS) that ticks down. Use it with /countdown and a video, or when someone asks for it."
---

# /countdown

A 3-2-1 countdown with a ring, or a live offer clock (HH:MM:SS) that ticks down.

## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; shared with `pixel-pop-video`; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Lines starting with `WARN_` are informational.
2. Read `~/.pixelpop/engine/TYPE.md` and follow its flow: brand, video, moments, plan, control stills, render. Fonts and colors come from the project's `.pixelpop/design-system.md` (TYPE.md "Brand first").

## When to use it
- `numbers` (default): before a reveal or a before/after. `start` 3, optional `final` ("¡YA!").
- `clock`: for a real offer deadline. **Only with the real time the person gives**; never invent urgency (see `knowledge/ctas.md`). `units` in the brand language (`["HORAS","MIN","SEG"]`).

## Layer
```json
{"effect": "countdown", "from": 30.0, "to": 33.0, "start": 3, "final": "¡YA!"}
```
Options: `mode` (`numbers`/`clock`), `start`, `final`, `time` ("02:15:00"), `text` (above the clock), `units`, `color`, `font`, `dim` (darken the video, default true), `position`/`y`.

Can be combined with any other text of this plugin, and with `pixel-pop-video` effects, in the same plan (see TYPE.md).
