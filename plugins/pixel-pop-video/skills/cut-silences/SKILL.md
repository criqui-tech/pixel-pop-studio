---
name: cut-silences
description: Automatically cuts the silences and long pauses out of a talking video, with an alternate zoom on each cut so the jump isn't noticeable. Use it with /cut-silences and a video, or when someone asks to remove silences, remove pauses, jump cuts or make the video snappier.
---

# /cut-silences

Removes the long pauses between phrases (and the silence at the start and end) using the transcription, and alternates a slight zoom on each cut so the jump isn't noticeable. It's the first step of almost every edit.

## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Warnings starting with `WARN_` are informational (the engine falls back automatically).
2. Read `~/.pixelpop/engine/EDITOR.md` and follow its flow: video, moments, plan, control stills, render. Read the brand style from `.pixelpop/design-system.md` in the project (see EDITOR.md "Style").

## When to use it
- It covers the whole video: `from` 0, `to` = duration.
- `threshold`: how long a pause must be to cut it (0.45 s by default; 0.3 for a very snappy pace, 0.7 for something more natural).
- The other effects in the plan stay in the original video's time: the engine adjusts them automatically.
- Tell the person how many seconds were removed (the render prints it).

## Layer
```json
{"effect": "cut-silences", "from": 0, "to": 45.2, "threshold": 0.45}
```
Options: `threshold` (0.45 s), `margin` (0.12 s of air before and after each phrase), `alternate_zoom` (true; false = hard cuts), `zoom` (1.08), `noise_db` (-38; only used when there's no clear speech and silences are detected by audio level).

Can be combined with any other effect in the pack in the same plan (see EDITOR.md).
