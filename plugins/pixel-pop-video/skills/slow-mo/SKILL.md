---
name: slow-mo
description: Puts a section of the video in slow motion, with smooth movement and the audio stretched or silent. Use it with /slow-mo and a video, or when someone asks for slow motion or to slow it down.
---

# /slow-mo

Smooth slow motion on a section: it creates the in-between frames so it doesn't look choppy. Ideal for a gesture, a product in motion or a dramatic moment.

## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Warnings starting with `WARN_` are informational (the engine falls back automatically).
2. Read `~/.pixelpop/engine/EDITOR.md` and follow its flow: video, moments, plan, control stills, render. Read the brand style from `.pixelpop/design-system.md` in the project (see EDITOR.md "Style").

## When to use it
- Use it on a gesture or action (showing a product, a hand movement, a reaction), 1 to 3 s of the original.
- While someone is talking it looks odd: if there is voice in that section, suggest `"audio": "silent"` or pick a moment without voice.
- Smooth slow motion takes time to process (roughly 30 s per second); tell the person.

Times (`from`, `to`) are always in the original video's time, as they come out of the transcript: the engine adjusts them itself when the video changes duration.

## Layer
```json
{"effect": "slow-mo", "from": 2.3, "to": 3.6, "speed": 0.5, "label": "0.5x"}
```
Options: `speed` (0.5; from 0.2 to 0.9), `audio`: `"slow"` (default) or `"silent"`, `smooth` (true; false = faster to process but less smooth), `label` (optional text like "0.5x").

Can be combined with any other effect in the pack in the same plan (see EDITOR.md).
