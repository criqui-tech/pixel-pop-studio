---
name: rewind
description: "Rewind effect: the video goes back fast with a VHS tape look and plays the section again. Use it with /rewind and a video, or when someone asks to rewind, go back or repeat a part. On-screen text is Spanish by default (\"REBOBINANDO\")."
---

# /rewind

Rewinds a section with a VHS tape look (lines, noise and "◀◀ REBOBINANDO") and plays it again. It serves to repeat a key moment or for a "wait, what?".

## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Warnings starting with `WARN_` are informational (the engine falls back automatically).
2. Read `~/.pixelpop/engine/EDITOR.md` and follow its flow: video, moments, plan, control stills, render. Read the brand style from `.pixelpop/design-system.md` in the project (see EDITOR.md "Style").

## When to use it
- `from` and `to` mark the section that gets rewound (in the original video): first it plays normally, then it rewinds back to `from` and repeats.
- Pick a section of 1.5 to 4 s with something worth seeing twice.

Times (`from`, `to`) are always in the original video's time, as they come out of the transcript: the engine adjusts them itself when the video changes duration.

## Layer
```json
{"effect": "rewind", "from": 6.6, "to": 8.6, "speed": 3, "repeat": true}
```
Options: rewind `speed` (3; from 1.5 to 6), `repeat` (true = plays the section again; false = continues after the rewind), `text` ("REBOBINANDO" by default).

Can be combined with any other effect in the pack in the same plan (see EDITOR.md).
