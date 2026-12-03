---
name: beat-zoom
description: "Zoom punches synced to the music's rhythm: on each beat (or every 2 or 4) the image makes a small jump forward. Use it with /beat-zoom and a video, or when someone asks for zoom on the beat, zoom to the rhythm, the image jumping with the music or a beat-synced edit."
---

# /beat-zoom

Detects the beats of the music and gives a zoom pulse on each one. If the plan has `/music`, it follows that song; otherwise, the video's audio.

## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Warnings starting with `WARN_` are informational (the engine falls back automatically).
2. Read `~/.pixelpop/engine/EDITOR.md` and follow its flow: video, moments, plan, control stills, render. Read the brand style from `.pixelpop/design-system.md` in the project (see EDITOR.md "Style").

## When to use it
- In videos with marked music (montages, products, before and after, dance or travel reels). In a talking video without music it makes no sense.
- Better in sections (the hook, the climax) than over the whole video. If it's too frequent, use `"every": 2`.

## Layer
```json
{"effect": "beat-zoom", "from": 0, "to": 8.0, "zoom": 0.07, "every": 1}
```
Options: `zoom` (punch strength, 0.07; from 0.03 to 0.15), `every` (1 = every beat, 2, 4…), `decay` (seconds it takes to return, 0.2), `variable_strength` (false = all punches equal). The detected BPM is printed in the console.

Can be combined with any other effect in the pack in the same plan (see EDITOR.md).
