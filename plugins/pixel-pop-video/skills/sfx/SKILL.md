---
name: sfx
description: Adds sound effects synced to the video (whoosh, pop, click, impact, notification, cash register, shutter, keys…) at the chosen moments and on the cuts, and adjusts the volume of all sounds. Use it with /sfx and a video, or when someone asks for sound effects, SFX or sounds on the cuts.
---

# /sfx

Synced sounds: they go at the exact moments you choose (a sale, a click, a hit) and, if silences were cut, a soft swoosh on each cut. It also raises or lowers the volume of all the sounds from the other effects.

## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Warnings starting with `WARN_` are informational (the engine falls back automatically).
2. Read `~/.pixelpop/engine/EDITOR.md` and follow its flow: video, moments, plan, control stills, render. Read the brand style from `.pixelpop/design-system.md` in the project (see EDITOR.md "Style").

## When to use it
- Transcribe and look for moments that call for a sound: a number or a sale (`cash_register`), a message (`notification`), a photo (`shutter`), typing (`key`), a hit (`impact`), something appearing (`pop`, `bubble`), something passing (`whoosh`, `swoosh_up`, `swoosh_down`).
- Less is more: 4 to 8 sounds in a 30 s video.
- `level`: `subtle` if the video is calm, `strong` if it's very dynamic.

## Layer
```json
{"effect": "sfx", "from": 0, "to": 45.2, "level": "medium", "sounds": [{"type": "cash_register", "at": 15.6}, {"type": "notification", "at": 12.0}]}
```
Sounds from the audio library: `{"file": "<path from library.py search sfx>", "at": 3.2}` (see EDITOR.md "Audio library"). Without a library of their own, `search` still answers: interface sounds from real-sfx's CC0 pack and, when nothing matches, Openverse candidates to download with `library.py fetch <id> sfx --tag <word>` (CC0 preferred); earshot can synthesize what is still missing. Every candidate comes with `"heard"` (earshot listened to it): use `strong` or `plausible` ones, describe the sound you need with `--hear "<source + action>"`, and after rendering check the result with `library.py ears timeline <render.mp4>` (each sound's real time against the cuts).
Options: `sounds` (`type` or `file` + `at`, and optional `vol` from 0 to 1), `level` (`subtle`, `medium`, `strong`: volume of all sounds), `on_cuts` (true). Types: `whoosh`, `swoosh_up`, `swoosh_down`, `pop`, `bubble`, `click`, `tick`, `key`, `ding`, `notification`, `cash_register`, `shutter`, `impact`, `boom`, `stamp`, `riser`, `glitch`, `rewind`, `flash`, `freeze`.

Can be combined with any other effect in the pack in the same plan (see EDITOR.md).
