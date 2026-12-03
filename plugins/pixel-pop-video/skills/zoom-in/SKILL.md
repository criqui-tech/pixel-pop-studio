---
name: zoom-in
description: Noticeable, smooth zoom toward the face on a key word of a vertical or horizontal video. Use it with /zoom-in and a video, or when someone asks for a zoom, a punch-in or a quick push-in.
---

# /zoom-in

Noticeable, smooth zoom toward the face right on a word. It's the most used device to underline an idea.

## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Warnings starting with `WARN_` are informational (the engine falls back automatically).
2. Read `~/.pixelpop/engine/EDITOR.md` and follow its flow: video, moments, plan, control stills, render. Read the brand style from `.pixelpop/design-system.md` in the project (see EDITOR.md "Style").

## When to use it
- If the person says the word, use it. If not, transcribe and pick 2 to 4 strong words: numbers, prices, "gratis", "nunca", "secreto", the punchline of a phrase.
- `from` = start of the word − 0.05 s. `to` = end of that phrase or the next pause (1 to 3 s).

## Layer
```json
{"effect": "zoom-in", "from": 2.76, "to": 4.2, "zoom": 1.25}
```
Options: `zoom` (1.25; from 1.1 to 1.5), `attack` (0.45 s to get there; 0.25 faster, 0.7 slower), `return`: `"cut"` (snaps back, default) or `"smooth"`.

Can be combined with any other effect in the pack in the same plan (see EDITOR.md).
