---
name: shake
description: Camera shake on a hit or strong moment of a video. Use it with /shake and a video, or when someone asks for camera shake, a tremor or an impact.
---

# /shake

A short camera shake that underlines a hit: a strong word, a clap, a music cut.

## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Warnings starting with `WARN_` are informational (the engine falls back automatically).
2. Read `~/.pixelpop/engine/EDITOR.md` and follow its flow: video, moments, plan, control stills, render. Read the brand style from `.pixelpop/design-system.md` in the project (see EDITOR.md "Style").

## When to use it
- If the person says the word, use it. If not, transcribe and look for the strongest word or the punchline ("problema", "nunca", "boom").
- `from` = start of the word − 0.03 s. `to` = `from` + 0.4 to 0.8 s.
- Use it only if the person asks for it: don't add it on your own.

## Layer
```json
{"effect": "shake", "from": 13.52, "to": 14.1, "intensity": 1}
```
Options: `intensity` (1; from 0.5 light to 2 strong).

Can be combined with any other effect in the pack in the same plan (see EDITOR.md).
