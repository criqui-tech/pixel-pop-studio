---
name: logo-sting
description: "Animates the brand logo's entrance: fullscreen with a colored background and a shine, or small in a corner. Use it with /logo-sting and the video, or when someone asks to add the logo, a logo intro, a branded outro or a video signature. Content is Spanish by default."
---

# /logo-sting

Logo animation: **fullscreen** (colored background entering as a circle, logo with a bounce or reveal, ring and shine, and an exit that reveals the video) or **corner** (the logo appears small at the top right).

## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Warnings starting with `WARN_` are informational (the engine falls back automatically).
2. Read `~/.pixelpop/engine/EDITOR.md` and follow its flow: video, moments, plan, control stills, render. Read the brand style from `.pixelpop/design-system.md` in the project (see EDITOR.md "Style").

## When to use it
- Use the logo from the project's `.pixelpop/assets/` (PNG with transparent background or SVG). If there is none, ask for it; without one, use the brand name as text.
- Fullscreen: at the start (0 to 2 s) or at the end (the last 2 to 2.5 s). Corner: at any moment, 2 to 4 s.
- `background`: the brand color from `.pixelpop/design-system.md`. If the logo is light, a dark background, and vice versa.

## Layer
```json
{"effect": "logo-sting", "from": 0, "to": 2.0, "logo_file": "logo.png", "text": "Academia de marketing", "background": "#000E43"}
```
Options: `logo_file` (path relative to the plan or absolute), `text` (phrase under the logo), `background` (color), `style` (`pop` or `reveal`), `position` (`fullscreen` or `corner`).
Colors and fonts come from the plan's `style`, filled from the project's `.pixelpop/design-system.md` (see EDITOR.md "Style").

Can be combined with any other effect in the same plan (see EDITOR.md).
