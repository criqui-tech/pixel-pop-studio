---
name: video-assemble
description: "Assembles a mixed video from recorded clips, AI-generated clips, images, color cards, B-roll and voice-over into one timeline with transitions, graphics, music and SFX. Use it with /video-assemble, or when the script mixes filmed and generated shots, when joining several clips, or for long videos with sections."
---

# /video-assemble

Path 3 of 3: mixed. Everything goes into one `timeline.json` and `assemble.mjs` renders it in one pass (see EDITOR.md "Multi-clip timeline").

## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Warnings starting with `WARN_` are informational (the engine falls back automatically).
2. Read `~/.pixelpop/engine/EDITOR.md` and follow its flow. Read the brand style from `.pixelpop/design-system.md` in the project (see EDITOR.md "Style").

## Flow
1. Read `script.md`: REC shots → recorded files (ask for missing ones), GEN shots → generate with `/video-generate` rules (cost gate), MG shots → color/image clips + graphic layers, BROLL → `broll` entries.
2. Write `timeline.json` next to the piece. Run `node ~/.pixelpop/engine/assemble.mjs timeline.json out.mp4 --map` to get where each clip lands; place layers, B-roll, SFX and music in **output** seconds using that map.
3. Show the plan as a table (Second · Clip/Effect · Detail) and wait for "ok".
4. Control stills (`--still`), check them yourself (faces not covered, text inside safe zones, transitions readable), then `--draft` or final.
5. Captions with `pixel-pop-type` on the result if installed. Save renders and `credits.md`.
