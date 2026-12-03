---
name: music
description: Adds background music to a video that ducks automatically when the person speaks and comes back up in the pauses, with smooth fade in and out. Use it with /music and a video, or when someone asks for background music or a song that doesn't cover the voice.
---

# /music

Background music that goes down by itself when there is voice and back up in the pauses, with smooth fade in and out. The person brings their own music (an audio file); the pack doesn't generate music.

## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Warnings starting with `WARN_` are informational (the engine falls back automatically).
2. Read `~/.pixelpop/engine/EDITOR.md` and follow its flow: video, moments, plan, control stills, render. Read the brand style from `.pixelpop/design-system.md` in the project (see EDITOR.md "Style").

## When to use it
- If they didn't bring a file, search the audio library: `PY ENGINE/audio/library.py search music "<mood words>" --min <video seconds>` (see EDITOR.md "Audio library") and propose 2–3 options, each with what earshot heard (`"heard"`; add `--hear "<genre, instruments, energy>"` to say what to listen for). You cannot hear: do not describe a track beyond that reading. With no music in the library the same command lists Openverse candidates (Jamendo, CC0 or CC-BY): show title, creator, license, duration and the `page` link to listen, and download the chosen one with `library.py fetch <id> music --tag <mood>`. Only licensed music (library, own, purchased); for trending sounds, tell them to add the sound in the app when publishing. Add the license line to `credits.md`.
- It usually covers the whole video. `volume` 0.15 to 0.3 depending on how present they want it.

## Layer
```json
{"effect": "music", "from": 0, "to": 45.2, "music_file": "cancion.mp3", "volume": 0.22}
```
Options: `music_file` (path relative to the plan or absolute), `volume` (0.22), `duck_under_voice` (true).

Can be combined with any other effect in the pack in the same plan (see EDITOR.md).
