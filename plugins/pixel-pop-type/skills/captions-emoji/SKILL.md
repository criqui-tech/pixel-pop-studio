---
name: captions-emoji
description: "Classic captions plus an emoji that pops above when a key word is said. Use it with /captions-emoji and a video, or when someone asks for emoji captions/subtitles (subtítulos emoji)."
---

# /captions-emoji

Classic captions plus an emoji that pops above when a key word is said. Good for: Food, sales, social, fun content. Default font: brand heading font (the brand's `captionFont` or the layer's `font` win).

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
{"effect": "captions", "from": 0, "to": 45.2, "style": "emoji", "corrections": {"wasap": "WhatsApp"}, "emojis": {"dinero": "💰", "error": "❌"}}
```
Options: `font` (any font from `/fonts` or a brand `.ttf`/`.otf` path), `color` (highlight color), `size`, `uppercase` (true/false), `words_per_block`, `position` (default below the face, `center`, `top`) or `y` (0 to 1), `corrections`, `language` (transcription language, `es` by default), `phrases` (already-translated captions, see `/translate-captions`).

## Watch out
- Pick 1 emoji every 2–3 blocks, only on key words (money 💰, fire 🔥, error ❌, time ⏰, food 🍔…). Don't flood the video.
- Only emojis listed in `~/.pixelpop/engine/public/emoji/list.json`. Extra option: `emojis` (`{"word": "🔥"}`).

Can be combined with any other text of this plugin, and with `pixel-pop-video` effects, in the same plan (see TYPE.md).
