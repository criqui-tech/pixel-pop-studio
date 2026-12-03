---
name: zoom-soft
description: Slow, cinematic push-in toward the face during a phrase. Use it with /zoom-soft and a video, or when someone asks for a slow zoom, a push-in or a gentle zoom.
---

# /zoom-soft

Slow, cinematic push-in during a phrase. It adds tension or intimacy without the effect being noticeable.

## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Warnings starting with `WARN_` are informational (the engine falls back automatically).
2. Read `~/.pixelpop/engine/EDITOR.md` and follow its flow: video, moments, plan, control stills, render. Read the brand style from `.pixelpop/design-system.md` in the project (see EDITOR.md "Style").

## When to use it
- Use it on emotional phrases, stories or moments of reflection, 2 to 6 s.
- `from` = start of the phrase. `to` = end of the phrase.

## Layer
```json
{"effect": "zoom-soft", "from": 4.8, "to": 8.1, "zoom": 1.18}
```
Options: `zoom` (1.18; from 1.08 to 1.35), `return`: `"cut"` (default) or `"smooth"`.

Can be combined with any other effect in the pack in the same plan (see EDITOR.md).
