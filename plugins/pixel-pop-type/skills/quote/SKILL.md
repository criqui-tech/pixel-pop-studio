---
name: quote
description: "Highlighted sentence with big quote marks, word-by-word entrance and an author line. Use it with /quote and a video, or when someone asks for it."
---

# /quote

Highlighted sentence with big quote marks, word-by-word entrance and an author line.

## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; shared with `pixel-pop-video`; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Lines starting with `WARN_` are informational.
2. Read `~/.pixelpop/engine/TYPE.md` and follow its flow: brand, video, moments, plan, control stills, render. Fonts and colors come from the project's `.pixelpop/design-system.md` (TYPE.md "Brand first").

## When to use it
- For a phrase the person says that deserves to be remembered, or a real testimonial/quote they give you. **Never invent quotes or authors**; if there's no real author, leave `author` empty.
- `highlight`: 1–2 words in italic + color. 3–6 s, depending on the length.

## Layer
```json
{"effect": "quote", "from": 12.0, "to": 16.5, "text": "La calidad nunca es un accidente", "author": "Ana Gómez", "highlight": "calidad"}
```
Options: `text`, `author`, `highlight`, `color`, `font` (default playfair), `size`, `position`/`y`.

Can be combined with any other text of this plugin, and with `pixel-pop-video` effects, in the same plan (see TYPE.md).
