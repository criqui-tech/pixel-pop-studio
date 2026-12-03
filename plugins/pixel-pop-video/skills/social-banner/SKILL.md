---
name: social-banner
description: "Shows the brand's social handles with a no-pressure follow invite (never 'follow me for more'), taken from .pixelpop/config.json. Use it with /social-banner, or when someone wants their Instagram/TikTok/YouTube handle, a follow invite or social info on the video."
---

# /social-banner



## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Warnings starting with `WARN_` are informational (the engine falls back automatically).
2. Read `~/.pixelpop/engine/EDITOR.md` and follow its flow. Read the brand style from `.pixelpop/design-system.md` in the project (see EDITOR.md "Style").

## When
- Once around 30–40 % of a long video and/or in the end screen. Short videos: only if it is the single CTA of the piece.
- Handles come from `.pixelpop/config.json → socialHandles` (ask if empty). Invite wording follows `knowledge/ctas.md` of pixel-pop-studio: "Más tutoriales así en el perfil", not "sígueme para más".

## Layer
```json
{"effect": "social-banner", "from": 12.0, "to": 15.0, "handles": [{"platform": "instagram", "handle": "@marca"}, {"platform": "tiktok", "handle": "@marca"}], "text": "Más tutoriales así en el perfil", "position": "bottom"}
```
Platforms: `instagram`, `tiktok`, `youtube`, `linkedin`, `x`, `facebook`, `whatsapp`, `web`.
