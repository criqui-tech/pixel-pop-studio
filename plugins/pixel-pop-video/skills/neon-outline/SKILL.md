---
name: neon-outline
description: Draws a neon light line around the person or an object that follows it frame by frame. Use it with /neon-outline and the video, or when someone asks for a neon outline, light border, outline or glow around the person. Content is Spanish by default.
---

# /neon-outline

A bright neon line surrounds the silhouette of the person (or an object) and pulses softly. Very eye-catching on a hook or a key moment.

## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Warnings starting with `WARN_` are informational (the engine falls back automatically).
2. Read `~/.pixelpop/engine/EDITOR.md` and follow its flow: video, moments, plan, control stills, render. Read the brand style from `.pixelpop/design-system.md` in the project (see EDITOR.md "Style").

## When to use it
- On the hook or a strong sentence, 1.5 to 4 s. Works best over dark or mid-tone backgrounds.
- Color: one that contrasts with the background and the clothes (cyan, magenta, lime green, yellow), or the brand accent from `.pixelpop/design-system.md` if it contrasts.

## Layer
```json
{"effect": "neon-outline", "from": 0.4, "to": 3.2, "color": "#00E5FF"}
```
Options: `color` (hex, #00E5FF), `thickness` (1; 0.5 to 3), `pulse` (beats per second, 1.2), `subject` (`"object"` with `point` or `box`; the person by default).

Can be combined with any other effect in the same plan (see EDITOR.md).
