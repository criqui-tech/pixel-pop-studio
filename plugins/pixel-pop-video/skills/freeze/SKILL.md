---
name: freeze
description: Freezes the video image at an instant for a few seconds and adds a text with a hand-drawn arrow pointing at the person. Use it with /freeze and a video, or when someone asks for a freeze frame, to pause the image or to point something out. On-screen text is Spanish by default.
---

# /freeze

Freezes the image at an instant, with a flash, the image slightly darker at the edges and a text with a hand-drawn arrow pointing at the person. The video continues right where it paused.

## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Warnings starting with `WARN_` are informational (the engine falls back automatically).
2. Read `~/.pixelpop/engine/EDITOR.md` and follow its flow: video, moments, plan, control stills, render. Read the brand style from `.pixelpop/design-system.md` in the project (see EDITOR.md "Style").

## When to use it
- Use it to point something out or introduce someone ("Este soy yo hace 3 años", "Error #1"), or for a comic pause.
- `from` = the instant to freeze (in the original video). `to` = `from` + the length of the pause (1.5 to 3 s).
- `text`: about 4 words max. With no text, it just freezes with the flash.

Times (`from`, `to`) are always in the original video's time, as they come out of the transcript: the engine adjusts them itself when the video changes duration.

## Layer
```json
{"effect": "freeze", "from": 5.0, "to": 7.0, "text": "Llevan años así"}
```
Options: `text`, `color` (text background; the style's accent by default).

Can be combined with any other effect in the pack in the same plan (see EDITOR.md).
