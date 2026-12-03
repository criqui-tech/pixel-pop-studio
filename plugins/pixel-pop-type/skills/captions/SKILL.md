---
name: captions
description: "Word-by-word animated captions (subtitles) for a video in one of 16 styles, chosen for the brand and niche, in the brand's fonts and colors. Use it with /captions and a video, or when someone asks to add captions, subtitles or subtítulos without naming a style."
---

# /captions

Word-by-word animated captions. Picks the style for the person when they don't name one.

## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; shared with `pixel-pop-video`; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Lines starting with `WARN_` are informational.
2. Read `~/.pixelpop/engine/TYPE.md` and follow its flow: brand, video, moments, plan, control stills, render. Fonts and colors come from the project's `.pixelpop/design-system.md` (TYPE.md "Brand first").

## Choosing the style
- If the person names a style, use its command's notes (`/captions-<style>`).
- Otherwise read `.pixelpop/brand.md` and `design-system.md` and pick from TYPE.md's captions table by niche and tone: premium/calm → `minimal` or `elegant`; education → `box` or `highlighter`; sales/motivation → `impact` (short videos) or `classic`; playful → `pop`, `3d` or `emoji`. When in doubt, `classic` in the brand's heading font and highlight color.
- Say which style you chose in one line, and offer to show 2–3 alternatives as control stills.

## When to use it
- It goes over the whole video: `from` 0, `to` = duration (or only the span the person asks for). The engine transcribes by itself.
- Read the transcript: brands, names or misspelled words are fixed in `corrections` (`{"wasap": "WhatsApp"}`).
- If the video has a `title-hook` or another big text at the start, start the captions after it so they don't overlap.
- For captions in another language use `/translate-captions`.

## Layer
```json
{"effect": "captions", "from": 0, "to": 45.2, "style": "classic", "corrections": {"wasap": "WhatsApp"}}
```
Options: `font` (any font from `/fonts` or a brand `.ttf`/`.otf` path), `color` (highlight color), `size`, `uppercase` (true/false), `words_per_block`, `position` (default below the face, `center`, `top`) or `y` (0 to 1), `corrections`, `language` (transcription language, `es` by default), `phrases` (already-translated captions, see `/translate-captions`).

Can be combined with any other text of this plugin, and with `pixel-pop-video` effects, in the same plan (see TYPE.md).
