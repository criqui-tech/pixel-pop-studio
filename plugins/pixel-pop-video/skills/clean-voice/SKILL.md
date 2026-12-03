---
name: clean-voice
description: "Cleans up the voice in a video: reduces background noise, removes rumble and harsh esses and gives the voice presence, at the standard social-media loudness (−14 LUFS). Use it with /clean-voice and a video, or when someone asks to improve the audio, remove noise or make the voice sound better."
---

# /clean-voice

Improves the voice audio: reduces constant background noise (air conditioning, fridge, soft street noise), removes low rumble, softens the esses and adds presence. The whole video comes out at −14 LUFS, the standard loudness for Reels and TikTok.

## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Warnings starting with `WARN_` are informational (the engine falls back automatically).
2. Read `~/.pixelpop/engine/EDITOR.md` and follow its flow: video, moments, plan, control stills, render. Read the brand style from `.pixelpop/design-system.md` in the project (see EDITOR.md "Style").

## When to use it
- It covers the whole video. Use it when the person says there's noise or they recorded without a microphone.
- `intensity`: `light` if the audio is already good, `medium` (default), `strong` if there's a lot of noise (it can sound a bit metallic).
- It doesn't work miracles with loud, changing noise (music, people talking, strong wind); tell them honestly.

## Layer
```json
{"effect": "clean-voice", "from": 0, "to": 45.2, "intensity": "medium"}
```
Options: `intensity` (`light`, `medium`, `strong`).

Can be combined with any other effect in the pack in the same plan (see EDITOR.md).
