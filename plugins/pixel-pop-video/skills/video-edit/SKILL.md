---
name: video-edit
description: "Edits recorded footage into a finished social video: cleans the voice, cuts silences, adds effects, captions, B-roll, graphics, music and SFX in one plan, following the script if there is one. Use it with /video-edit and a video (or a folder of raw clips), or when someone asks to edit their recording, a reel, a TikTok or a YouTube video."
---

# /video-edit

Path 1 of 3: the video is recorded material. One clip → `render.mjs`; several clips or B-roll → `assemble.mjs` (see EDITOR.md "Multi-clip timeline").

## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Warnings starting with `WARN_` are informational (the engine falls back automatically).
2. Read `~/.pixelpop/engine/EDITOR.md` and follow its flow. Read the brand style from `.pixelpop/design-system.md` in the project (see EDITOR.md "Style").

## Flow
1. Find the footage (attached, named, or in the project's `content/raw/` or `.pixelpop/config.json → rawFootageDir`). Never modify originals.
2. If the piece has a `script.md` (from `/script`), follow its shot list: order of clips, on-screen text, effects, transitions, SFX and music cues. If not, transcribe and propose a plan.
3. Ask (one message, only what is missing): format and size (vertical 1080×1920 / horizontal / square / 4:5), target duration, captions yes/no and style, music yes/no and mood.
4. Base edit: `clean-voice` + `cut-silences` over the whole video, then 3–6 targeted effects per 30 s on strong moments (one-line reason each). Long videos: add `lower-third` for the speaker, `chapter-card` per section, `progress-bar` for tutorials, one `social-banner` around 30–40 %, B-roll on every abstract claim, `end-screen` with the single CTA.
5. Music from the audio library (`/audio-library`), SFX 4–8 per 30 s (library, then real-sfx's pack and Openverse; earshot listens to every pick and synthesizes what is missing). After the render, listen to it: `library.py ears timeline <render.mp4>` and fix sounds that land off their cut.
6. Show the plan table (Second · Effect · Detail), wait for "ok", render control stills, check them yourself, then draft or final render.
7. Captions: if the `pixel-pop-type` plugin is installed, run it on the result; else use the `captions` layer.
8. Save to `content/pieces/<slug>/renders/` (or a "Results" folder) and write `credits.md` for any third-party audio.
