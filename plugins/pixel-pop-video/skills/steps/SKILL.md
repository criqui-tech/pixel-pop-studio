---
name: steps
description: Shows a numbered list of steps that appear and get checked off right when each one is said in the video. Use it with /steps and a video, or when someone asks for a step-by-step, steps, instructions, a recipe or a routine on screen. On-screen text is Spanish by default.
---

# /steps

Numbered list of steps that appear one by one in time with the audio: the current step is highlighted and the previous ones get struck through. For tutorials, recipes, beauty routines or "how to buy".

## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Warnings starting with `WARN_` are informational (the engine falls back automatically).
2. Read `~/.pixelpop/engine/EDITOR.md` and follow its flow: video, moments, plan, control stills, render. Read the brand style from `.pixelpop/design-system.md` in the project (see EDITOR.md "Style").

## When to use it
- Transcribe and find the steps: "primero", "segundo", "luego", "después", "por último", numbers ("paso 1").
- Each step with its `at` = the second they start saying it. Texts of 4 or 5 words max (summarize what they say).
- `from` = 0.3 s before the first step; `to` = 1.5 s after the last one. 6 steps max.

## Layer
```json
{"effect": "steps", "from": 0.3, "to": 4.6, "title": "Cómo pedir", "steps": [{"text": "Escríbenos", "at": 0.7}, {"text": "Elige tu talla", "at": 1.8}, {"text": "Recibe en casa", "at": 2.9}]}
```
Options: `title` (optional), `steps` (`text` + `at`), `y` (0 to 1 to pin the height).
Colors and fonts come from the plan `style` (see EDITOR.md).

Can be combined with any other effect in the pack in the same plan (see EDITOR.md).
