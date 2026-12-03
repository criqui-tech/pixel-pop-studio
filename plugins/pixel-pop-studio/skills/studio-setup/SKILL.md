---
name: studio-setup
description: "One-time setup and health check for Pixel Pop Studio: installs what the plugins need, stores the APIMart API key safely, runs a short test and reports what works in plain words. Use with /studio-setup, on first use, or when something fails ('no funciona', 'render falla', 'doctor', 'configura', 'instala')."
---

# /studio-setup

Leaves the installed Pixel Pop plugins ready on this computer. The person is not technical: do everything yourself, talk in the brand language (Spanish by default) in short sentences, and never ask them to type commands except the optional key step below.
`STUDIO` = this plugin's folder = `<base dir>/../..` (the skill's "Base directory" is shown above).

## 1. Tools and image composer
Run `bash "STUDIO/setup.sh"`.
- `READY` → go on.
- `MISSING_NODE` / `MISSING_PYTHON` / `MISSING_FFMPEG` (each line says how): install them yourself — Mac `brew install node python ffmpeg` (if `brew` is missing, install Homebrew from brew.sh first and tell the person it may ask for their Mac password), Windows `winget install OpenJS.NodeJS Python.Python.3.12 Gyan.FFmpeg` (then use Git Bash; a new terminal may be needed for PATH), Linux `apt install nodejs npm python3 python3-venv ffmpeg`. Then run it again.
- `WARN_IMAGES_NOT_PREPARED` → retry once; if it persists, images will retry on first use (say so).

## 2. Video and typography plugins
Run `bash "STUDIO/setup.sh" --plugins`. For each plugin with a path, run `bash "<path>/setup.sh"` and wait for `READY`.
- The first run installs the shared engine in `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB of tools and models): say it happens only once, and run it in the background if your tool allows long commands.
- Both plugins share one engine: run the second one after the first finishes.
- `WARN_*` lines are informational (see "Fallbacks").
- If a plugin is `NOT_INSTALLED`, just mention what it adds (video editing / captions) and how to add it (Customize → Plugins → Pixel Pop Studio, or `/plugin install pixel-pop-video@pixel-pop-studio`).

## 3. APIMart key (only for AI-generated images and video)
- `bash "STUDIO/setup.sh" --key-status`. `KEY_OK` → skip.
- Otherwise explain in two lines: APIMart creates images and video clips with AI and charges per generation; the key is made at apimart.ai (account → API keys) and is stored **only on this computer** in `~/.pixelpop/credentials.env`.
- Recommended: the person runs in their own terminal `bash "STUDIO/setup.sh" --set-key` (the key is not shown while typing). If they prefer to paste it in the chat, save it with `printf '%s\n' '<key>' | bash "STUDIO/setup.sh" --set-key-stdin` and **never repeat it** in your messages. Never write the key into the project, git, logs, plans or any other file.
- Without a key everything else works: strategy, copy, scripts, images with their own photos, editing recorded video, captions.
- To remove it: `--forget-key`.

## 4. Short test (only for installed parts)
- Images: `node "STUDIO/compose/test/run.mjs"` (renders the fictional demo brand; free, no AI). It prints `ok` lines.
- Video/typography: `node ~/.pixelpop/engine/smoke.mjs <tmp folder>` → `SMOKE_OK <files>`. Look at the two control stills yourself (a title on top, a big "OK" later) and offer to show them.
- AI provider (only with a key): `"STUDIO/engine/providers/pixelpop" gen image --prompt "test" --dry-run` must print the plan and the estimated cost **without generating**. Never run a paid generation as a test.

## 5. Project
Run `bash "STUDIO/setup.sh" --doctor "<project folder>"`. If it says `PROJECT NO_BRAND` or any of `voice.md` / `design-system.md` is `MISSING`, offer `/brand` now (it reads the project's existing design system and asks a few questions).

## 6. Report
A short table in the person's language: **Parte · Estado · Qué hacer**. Rows: Herramientas, Imágenes, Video, Subtítulos, IA (APIMart), Música y efectos (audio library path; how to add their own: `library/audio` README or `.pixelpop/assets/audio`), Marca del proyecto. Then one line with the next step (usually `/brand` or `/studio`). Point them to the guide `docs/GUIDE.es.md` in the repository for everyday recipes.

## Fallbacks (apply silently, mention only if they limit something)
- `WARN_BROWSER_FALLBACK <path>`: rendering uses an installed Chrome/Chromium. `WARN_NO_BROWSER`: install Google Chrome, then run the video `setup.sh --force`. You can also set `PIXELPOP_BROWSER=/path/to/chrome`.
- `WARN_ASR_PARAKEET`: Whisper's model host is blocked; transcription uses Parakeet v3. `WARN_ASR_UNAVAILABLE`: retry later; captions with given text (`phrases`) still work. Force Parakeet with `PIXELPOP_ASR=parakeet`.
- `WARN_SAM_UNAVAILABLE`: object tracking uses a lighter method; warn before `pixelate`, `magnify`, `spotlight`, `track-label`; `parallax-3d` is off.
- Something broken after an update: run the plugin's `setup.sh --force` (keeps models and cache, reinstalls dependencies).
- Disk: the engine cache (`~/.pixelpop/engine/.cache`) cleans itself (≤4 GB, 14 days).
