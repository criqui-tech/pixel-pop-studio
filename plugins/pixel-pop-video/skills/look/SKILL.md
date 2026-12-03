---
name: look
description: "Applies a color look to a video: warm, cool, cinema, black and white, vintage or vivid, over the whole video or a section. Use it with /look and a video, or when someone asks for a filter, color grading, cinema color or black and white."
---

# /look

Gives the video a color look, like a professional filter: **warm**, **cool**, **cinema** (contrast and vignette), **bw** (black and white), **vintage** or **vivid**.

## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Warnings starting with `WARN_` are informational (the engine falls back automatically).
2. Read `~/.pixelpop/engine/EDITOR.md` and follow its flow: video, moments, plan, control stills, render. Read the brand style from `.pixelpop/design-system.md` in the project (see EDITOR.md "Style").

## When to use it
- If the person doesn't say the section, it goes over the whole video (`from` 0, `to` = duration) with `"transition": 0`.
- For a specific moment (a memory in black and white, for example) put it only on that phrase: it eases in and out.
- If they describe a style in other words ("warmer", "movie-like", "retro"), pick the closest one.

## Layer
```json
{"effect": "look", "from": 0, "to": 30.5, "style": "cinema", "transition": 0}
```
Options: `style`: `warm`, `cool`, `cinema`, `bw`, `vintage` or `vivid` (`cinema` by default); `intensity` (1; from 0.3 to 1); `transition` (0.3 s in and out; 0 = no transition).

Can be combined with any other effect in the pack in the same plan (see EDITOR.md).
