---
name: stat
description: "A number that counts up on screen with its label, timed to when it's said. Use it with /stat and a video, or when someone asks for it."
---

# /stat

A number that counts up on screen with its label, timed to when it's said.

## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; shared with `pixel-pop-video`; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Lines starting with `WARN_` are informational.
2. Read `~/.pixelpop/engine/TYPE.md` and follow its flow: brand, video, moments, plan, control stills, render. Fonts and colors come from the project's `.pixelpop/design-system.md` (TYPE.md "Brand first").

## When to use it
- Only real numbers the person says or writes (never invent or round them up). Land it on the word: `from` = start of the number − 0.05 s, 2–3 s long.

## Layer
```json
{"effect": "stat", "from": 6.2, "to": 9.0, "value": "3.500", "label": "clientes felices", "from_value": 0}
```
Options: `value` (keeps symbols like $, % or +), `label`, `from_value` (0), `y`.

Can be combined with any other text of this plugin, and with `pixel-pop-video` effects, in the same plan (see TYPE.md).
