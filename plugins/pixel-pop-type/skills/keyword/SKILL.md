---
name: keyword
description: "One huge word that hits the screen with a shake, optionally on a full-screen color. Use it with /keyword and a video, or when someone asks for it."
---

# /keyword

One huge word that hits the screen with a shake, optionally on a full-screen color.

## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; shared with `pixel-pop-video`; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Lines starting with `WARN_` are informational.
2. Read `~/.pixelpop/engine/TYPE.md` and follow its flow: brand, video, moments, plan, control stills, render. Fonts and colors come from the project's `.pixelpop/design-system.md` (TYPE.md "Brand first").

## When to use it
- On the single most important word of a sentence ("GRATIS", "NUNCA", "3X"). 1–1.5 s. Max 2–3 per video.
- `fullscreen: true` covers the frame with the brand accent color: use it as a punctuation beat, not over the face for long.

## Layer
```json
{"effect": "keyword", "from": 8.4, "to": 9.6, "text": "GRATIS"}
```
Options: `text` (`/` splits lines), `fullscreen`, `background`, `color`, `font` (default anton), `size`, `char_width`, `uppercase`, `position`/`y`.

Can be combined with any other text of this plugin, and with `pixel-pop-video` effects, in the same plan (see TYPE.md).
