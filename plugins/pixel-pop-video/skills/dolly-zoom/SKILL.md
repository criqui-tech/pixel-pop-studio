---
name: dolly-zoom
description: "Vertigo or dolly zoom effect: the person stays the same size while the background stretches or shrinks. Use it with /dolly-zoom and a video, or when someone asks for a vertigo effect or dolly zoom."
---

# /dolly-zoom

Cinema vertigo effect: the person stays the same and the background stretches behind them. It cuts out the person by itself, without a green screen.

## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Warnings starting with `WARN_` are informational (the engine falls back automatically).
2. Read `~/.pixelpop/engine/EDITOR.md` and follow its flow: video, moments, plan, control stills, render. Read the brand style from `.pixelpop/design-system.md` in the project (see EDITOR.md "Style").

## When to use it
- Use it on a moment of surprise or revelation ("y ahí me di cuenta…"), 1.5 to 3 s.
- It ends on a cut: put it right before a change of phrase or shot.
- It works better with a background with depth (a room) and the person still.

## Layer
```json
{"effect": "dolly-zoom", "from": 8.2, "to": 9.95, "direction": "open"}
```
Options: `zoom` (1.35; from 1.2 to 1.5), `direction`: `"open"` (the background moves away, default) or `"close"` (the background comes closer).

Can be combined with any other effect in the pack in the same plan (see EDITOR.md).
