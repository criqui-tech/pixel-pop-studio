---
name: video-generate
description: "Creates a video from AI-generated clips (text-to-video or image-to-video with APIMart) plus motion graphics, music and SFX, following the script's GEN and MG shots. Use it with /video-generate, or when someone wants a video without filming, an AI video, an animated ad or a motion graphics piece."
---

# /video-generate

Path 2 of 3: nothing is filmed. Clips come from the AI provider (APIMart via the `pixelpop` CLI) and are joined with `assemble.mjs`.

## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Warnings starting with `WARN_` are informational (the engine falls back automatically).
2. Read `~/.pixelpop/engine/EDITOR.md` and follow its flow. Read the brand style from `.pixelpop/design-system.md` in the project (see EDITOR.md "Style").

## Flow
1. Needs a script with a shot list (run `/script` first if there is none). Every GEN shot needs a prompt that passed the copyright checklist (`knowledge/copyright.md` of pixel-pop-studio): no third-party characters, logos, real people or "in the style of" living artists. Never ask the model to render text: text is added by the engine in the brand fonts.
2. Ask format and size. Check the key with `~/.pixelpop/engine/providers/pixelpop key status`; if it is missing, send the person to `/studio-setup` (the key is stored only on their computer).
3. **Cost gate:** show a table (shot · model · seconds · estimated cost) from `pixelpop gen video --prompt-file <shot>.txt --size 9:16 --duration <s> --out <piece>/assets/gen --dry-run` (`pixelpop models` lists models and prices) and wait for an explicit OK before generating. Never pass `--yes` without it.
4. Generate each GEN shot into `content/pieces/<slug>/assets/gen/` (record prompt, model, seed and cost in `prompts.json`). Look at a frame of each result (ffmpeg) and regenerate only shots that fail the brief (ask before spending again).
5. Build `timeline.json`: clips in script order, MG shots as `color` or `image` clips with graphic layers on top (e.g. `title-hook`, `data-chart`, `logo-sting`, `steps`), transitions picked by energy, music + SFX.
6. `node assemble.mjs timeline.json out.mp4 --still ...` → check stills → `--draft` if wanted → final.
