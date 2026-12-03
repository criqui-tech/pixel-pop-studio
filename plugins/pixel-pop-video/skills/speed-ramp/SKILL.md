---
name: speed-ramp
description: "Speed ramp: the video eases from normal speed into slow motion (or fast) and back, like in action and product edits. Use it with /speed-ramp and a video, or when someone asks for a speed ramp, a ramp, a sudden slowdown or slow motion that eases in."
---

# /speed-ramp

The speed goes down (or up) gradually to the chosen speed, holds, and returns to normal, without cuts. The slow motion stays smooth with in-between frames.

## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Warnings starting with `WARN_` are informational (the engine falls back automatically).
2. Read `~/.pixelpop/engine/EDITOR.md` and follow its flow: video, moments, plan, control stills, render. Read the brand style from `.pixelpop/design-system.md` in the project (see EDITOR.md "Style").

## When to use it
- On an eye-catching movement: a jump, a turn, a product falling or being poured, a gesture. From 1 to 4 s.
- It works great on the music's hit. The audio gets stretched; if it's annoying, use `"audio": "silent"` and music on top with `/music`.

## Layer
```json
{"effect": "speed-ramp", "from": 3.2, "to": 5.0, "speed": 0.3}
```
Options: `speed` (0.3 = very slow; greater than 1 = ramp toward fast, for example 3), `ramp` (seconds it takes to slow down and to come back, 0.5), `audio` (`"slow"` or `"silent"`), `smooth` (true). The plan's times are in the original video; the engine adjusts the rest. It can't overlap other time effects.

Can be combined with any other effect in the pack in the same plan (see EDITOR.md).
