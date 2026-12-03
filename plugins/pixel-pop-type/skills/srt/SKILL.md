---
name: srt
description: "Exports a video's subtitles as an .srt file (for YouTube, LinkedIn, ads or any editor), transcribed locally with word timings and brand-name corrections. Use it with /srt and a video, or when someone asks for an srt, subtitles file or closed captions."
---

# /srt

Exports the video's subtitles as `.srt`.

## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; shared with `pixel-pop-video`; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Lines starting with `WARN_` are informational.
2. Read `~/.pixelpop/engine/TYPE.md` and follow its flow: brand, video, moments, plan, control stills, render. Fonts and colors come from the project's `.pixelpop/design-system.md` (TYPE.md "Brand first").

## What to do
1. Transcribe and write the file (language from `.pixelpop/brand.md`, `es` by default):
   `cd ~/.pixelpop/engine && node srt.mjs <video> <video without extension>.srt --language es --phrases <folder>/phrases.json`
   `--per-block` (7 by default) sets the max words per subtitle; lines are capped at 42 characters and split in two balanced lines.
2. Read the result: fix brand names, people and places with `--corrections '{"wasap":"WhatsApp"}'` and run it again (the transcription is cached, it's instant).
3. Deliver the `.srt` next to the video (or in `content/pieces/<slug>/renders/`). Remind them in one line to review it before uploading.

For a translated `.srt` use `/translate-captions`.
