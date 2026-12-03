---
name: end-screen
description: "Adds an end screen with the piece's single CTA, the logo and the handle, in the brand's colors. Use it with /end-screen, or when someone asks for an ending, outro, closing card or final call to action."
---

# /end-screen



## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Warnings starting with `WARN_` are informational (the engine falls back automatically).
2. Read `~/.pixelpop/engine/EDITOR.md` and follow its flow. Read the brand style from `.pixelpop/design-system.md` in the project (see EDITOR.md "Style").

## Rules
- Exactly one CTA, chosen with `/cta` rules (save, share, comment keyword, profile visit, link). Real data only.
- 2–4 s. In short videos that loop, prefer a short end screen (≤ 1.5 s) or none, so the loop stays seamless.
- Logo from `.pixelpop/assets/logos/`.

## Layer
```json
{"effect": "end-screen", "from": 56.0, "to": 59.5, "cta": "Guárdalo para tu próxima compra", "subtitle": "", "handle": "@marca", "logo_file": "../../.pixelpop/assets/logos/logo.png", "background": "brand"}
```
Options: `cta`, `subtitle`, `handle`, `logo_file` (relative to the plan), `background` (`brand` or `blur`).
