---
name: audio-library
description: "Finds music and sound effects in the royalty-free audio library (brand audio, the repo's library/audio or a custom folder), indexes it, writes credits, and synthesizes missing SFX with earshot. Use it with /audio-library, or when someone asks for background music, a specific sound, to add their own music or to check audio licenses."
---

# /audio-library



## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~2 GB; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Warnings starting with `WARN_` are informational (the engine falls back automatically).
2. Read `~/.pixelpop/engine/EDITOR.md` and follow its flow. Read the brand style from `.pixelpop/design-system.md` in the project (see EDITOR.md "Style").

## Commands (engine python: `~/.pixelpop/engine/.venv/bin/python`)
- Where it looks: `python ~/.pixelpop/engine/audio/library.py where`
- Index after adding files: `python ~/.pixelpop/engine/audio/library.py index --bpm`
- Search: `python ~/.pixelpop/engine/audio/library.py search music "energetic upbeat" --min 30 --bpm 120` or `search sfx "whoosh fast"`
- Starter pack: `python ~/.pixelpop/engine/audio/library.py import [<download folder>]` lists the catalog files (Pixabay, with their download pages) that are missing from the personal library `~/.pixelpop/library/audio`; with a folder it files the ones found there, records the license and indexes.
- License for credits: `python ~/.pixelpop/engine/audio/library.py license <file>`
- Missing SFX: `python ~/.pixelpop/engine/audio/library.py make-sfx "short soft whoosh" out.wav` (needs earshot: `setup.sh --with-earshot`, ask first: it downloads ~350 MB).

## Rules
- Order: brand audio (`.pixelpop/assets/audio`) → personal library (`~/.pixelpop/library/audio`) → the plugin's library → earshot → built-in engine sounds. Never download music from YouTube/TikTok/Spotify; for trending sounds, tell the person to add them in the app when publishing.
- Licenses: CC0, CC-BY (credit), own or purchased only; NC/ND/SA are forbidden. Pixabay Content License files are fine to use in videos but go only in the personal library, never in a repo or shared folder (raw files can't be redistributed); the person downloads them. Write `credits.md` in the piece folder for every third-party file used.
- Music: mood and BPM from the script; cut on bar lines and land the drop on the key reveal (use `beat-zoom` / beats). Use with the `music` layer (`music_file` = the found path) and SFX with the `sfx` layer (`{"file": "<path>", "at": 3.2}`).
- Adding audio: put files in `library/audio/music/<mood>/` or `sfx/<type>/` of the repo (or `.pixelpop/assets/audio/` for one brand), add a line to `LICENSES.md`, then index.
