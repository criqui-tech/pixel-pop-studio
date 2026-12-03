---
name: translate-captions
description: "Translates a video's captions into another language, both burned into the video (any caption style) and as a translated .srt. Use it with /translate-captions and a video, or when someone asks for subtitles in English or another language."
---

# /translate-captions

Translated captions, in the video and as `.srt`.

## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; shared with `pixel-pop-video`; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Lines starting with `WARN_` are informational.
2. Read `~/.pixelpop/engine/TYPE.md` and follow its flow: brand, video, moments, plan, control stills, render. Fonts and colors come from the project's `.pixelpop/design-system.md` (TYPE.md "Brand first").

## What to do
1. Target language: if the person didn't say it, ask. Style: if they didn't say it, use the brand's usual caption style or `classic`.
2. Get the phrases with timings. `--per-block` by style: 2 for `impact`, `behind`, `3d`; 5 for `minimal`, `bubble`; 3 for the rest.
   `cd ~/.pixelpop/engine && node srt.mjs <video> <folder>/original.srt --language es --per-block 3 --phrases <folder>/phrases_es.json`
3. Translate each `text` of `phrases_es.json` yourself and save `phrases_<lang>.json` with the same `start` and `end`:
   - Natural, as a native would say it (not literal), keeping the brand voice from `.pixelpop/voice.md`. As short as the original (summarize if a phrase gets too long).
   - Don't translate brands, product names, proper names or @handles.
4. Write the translated `.srt`: `node srt.mjs --from-phrases <folder>/phrases_<lang>.json <video without extension>_<lang>.srt`
5. Burn them into the video with the layer (the content of `phrases_<lang>.json` goes in `phrases`):
```json
{"effect": "captions", "from": 0, "to": 45.2, "style": "classic", "phrases": [{"start": 0.4, "end": 1.4, "text": "WhatsApp wants to charge you"}]}
```
   and follow TYPE.md (control stills and render).
6. Deliver the video and the translated `.srt`. Remind them in one line to review the translation before posting.

In translated captions the highlight moves evenly through each phrase (not exactly word by word, because the voice is still in the original language).
