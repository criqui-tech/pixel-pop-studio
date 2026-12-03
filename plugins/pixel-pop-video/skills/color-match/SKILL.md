---
name: color-match
description: Copies the color and mood of a reference image (a photo, a movie frame or a post the person likes) and applies it to the whole video. Use it with /color-match and a video, or when someone asks for the video to look like the colors of a photo or another video.
---

# /color-match

Copies the colors and mood of a reference image: it measures the light and color of the reference and of the video and matches them with a gentle correction (with limits so skin doesn't look strange).

## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Warnings starting with `WARN_` are informational (the engine falls back automatically).
2. Read `~/.pixelpop/engine/EDITOR.md` and follow its flow: video, moments, plan, control stills, render. Read the brand style from `.pixelpop/design-system.md` in the project (see EDITOR.md "Style").

## When to use it
- Ask for the reference: a photo, a screenshot of a video or a post they like. Better if it has light and tones similar to what they want, not a logo or a flat color.
- It goes over the whole video. `intensity` 0.5 if they only want a touch, 0.9 for it to look very similar.
- Check the control still: if skin looks very strange, lower the intensity.

## Layer
```json
{"effect": "color-match", "from": 0, "to": 45.2, "reference_file": "reference.jpg", "intensity": 0.75}
```
Options: `reference_file` (path relative to the plan or absolute), `intensity` (0.75; from 0.3 to 1).

Can be combined with any other effect in the pack in the same plan (see EDITOR.md).
