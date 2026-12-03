---
name: remove-bg
description: Removes the video's background and delivers it with transparency (.mov ProRes 4444 or .webm) to use the person or product in any editor, without a green screen. Use it with /remove-bg and the video, or when someone asks to remove the background, a video without background, transparent, alpha or to cut out the person for editing. Content is Spanish by default.
---

# /remove-bg

Delivers the video with the person (or an object) alone and a transparent background, ready to put over anything in Premiere, Final Cut, DaVinci, CapCut or After Effects.

## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Warnings starting with `WARN_` are informational (the engine falls back automatically).
2. Read `~/.pixelpop/engine/EDITOR.md` and follow its flow: video, moments, plan, control stills, render. Read the brand style from `.pixelpop/design-system.md` in the project (see EDITOR.md "Style").

## When to use it
- Over the whole range the person wants to use (usually the whole video: `from` 0, `to` = duration).
- If their editor does not read transparency, offer a flat color background: `"background": "#00FF00"` (green for keying) or their brand color from `.pixelpop/design-system.md`.

## Layer
```json
{"effect": "remove-bg", "from": 0, "to": 15.0}
```
Options: `subject` (`"person"` by default, `"object"` with `point` or `box`, or `"green"` if the video already has a green screen), `background` (hex color instead of transparency).
Output: with transparency the file comes out as **.mov (ProRes 4444)**, heavy but compatible with every editor. If the person wants it for the web, give the output a `.webm` extension. Tell them the file is large.

Can be combined with any other effect in the same plan (see EDITOR.md).
