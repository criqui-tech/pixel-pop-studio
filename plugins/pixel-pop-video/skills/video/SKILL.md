---
name: video
description: Pixel Pop video editor umbrella command. Applies one or many video effects in a single render (zooms, color, transitions, time effects, motion graphics, sound, business graphics) using the brand's design system. Use it with /video and a video, or when someone asks to "edit this video", "add effects", or to see the list of available video effects. Content is Spanish by default.
---

# /video

General command of the video editor: applies one or several effects to the same video in a single render.

## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Lines starting with `WARN_` are informational (the engine falls back automatically; see EDITOR.md "Fallbacks").
2. Read `~/.pixelpop/engine/EDITOR.md` and follow its flow: video, moments, plan, control stills, render. Read the brand style from `.pixelpop/design-system.md` in the project (see EDITOR.md "Style").

## Which path
- One recorded video → this command (single plan with `render.mjs`).
- Several clips, B-roll, images or a long video with sections → `/video-assemble` (timeline). Nothing filmed → `/video-generate`. Full edit of raw footage → `/video-edit`.

## Building the plan
- If the person names the effects ("zoom on *dinero* and the price at the end"), build those layers.
- If they ask to "edit it" or for a "full edit", the base is `clean-voice` + `cut-silences` over the whole video, plus 3 to 6 point effects on top. Captions and animated text come from the **pixel-pop-type** plugin.
- If they only say "add effects", transcribe and propose a balanced plan: 3 to 6 effects for a 30 s video, on the strong moments. Explain in one line why each one. Don't include `shake` unless asked.
- If a `content/pieces/<slug>/script.md` exists for this video (from `/script`), use its marked moments, SFX and on-screen text as the starting point.
- Always show the plan table (Second · Effect · Detail) before rendering.

## Effect list
If they ask for it, show EDITOR.md's effects table in plain words, with each command (`/zoom-in`, `/price-pop`…).

## Updating
New effects arrive when the plugin is updated. The engine in `~/.pixelpop/engine` updates itself the next time any command runs (it is versioned by `VERSION`).
