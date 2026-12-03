---
name: captions-impact
description: "One or two giant words per block that hit the screen. Use it with /captions-impact and a video, or when someone asks for impact captions/subtitles (subtítulos impact)."
---

# /captions-impact

One or two giant words per block that hit the screen. Good for: Sales, motivation, strong statements. Default font: Anton (the brand's `captionFont` or the layer's `font` win).

## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; shared with `pixel-pop-video`; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Lines starting with `WARN_` are informational.
2. Read `~/.pixelpop/engine/TYPE.md` and follow its flow: brand, video, moments, plan, control stills, render. Fonts and colors come from the project's `.pixelpop/design-system.md` (TYPE.md "Brand first").

## When to use it
- It goes over the whole video: `from` 0, `to` = duration (or only the span the person asks for). The engine transcribes by itself.
- Read the transcript: brands, names or misspelled words are fixed in `corrections` (`{"wasap": "WhatsApp"}`).
- If the video has a `title-hook` or another big text at the start, start the captions after it so they don't overlap.
- For captions in another language use `/translate-captions`.

## Layer
```json
{"effect": "captions", "from": 0, "to": 45.2, "style": "impact", "corrections": {"wasap": "WhatsApp"}}
```
Options: `font` (any font from `/fonts` or a brand `.ttf`/`.otf` path), `color` (highlight color), `size`, `uppercase` (true/false), `words_per_block`, `position` (default below the face, `center`, `top`) or `y` (0 to 1), `corrections`, `language` (transcription language, `es` by default), `phrases` (already-translated captions, see `/translate-captions`).

## Watch out
- Use 1–2 words per block (the default). Best for short, punchy videos; for long talks prefer `classic` or `minimal`.

Can be combined with any other text of this plugin, and with `pixel-pop-video` effects, in the same plan (see TYPE.md).
