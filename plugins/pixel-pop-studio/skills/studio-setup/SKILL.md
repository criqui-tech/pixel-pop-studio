---
name: studio-setup
description: One-time setup and health check for Pixel Pop Studio — installs what the plugins need, stores the APIMart API key safely, runs a short test and reports what works. Use with /studio-setup, on first use, or when something fails ("no funciona", "render falla", "doctor", "configura").
---

# /studio-setup

Leaves the installed Pixel Pop plugins ready on this computer. Do everything yourself; the person is not technical.
At the end, report in a few lines what is ready and what is not.

## Steps
1. **Studio**: run `bash "<base dir>/../../setup.sh"`. It prints `READY`, or `MISSING_NODE` / `MISSING_PYTHON` / `MISSING_FFMPEG`.
   Install what is missing yourself (macOS: `brew install node python ffmpeg`; Windows: `winget install OpenJS.NodeJS Python.Python.3.12 Gyan.FFmpeg` and use Git Bash; Linux: `apt`/`dnf`), then run it again.
2. **Other plugins**: if `pixel-pop-video` or `pixel-pop-type` are installed (look for their `setup.sh` next to this plugin, e.g. `<base dir>/../../../pixel-pop-video/setup.sh`, or in the Claude plugins cache), run their `setup.sh` too and wait for `READY`. The first run installs the video engine (several minutes): say it is only this once.
3. **APIMart key** (needed only for AI image/video generation):
   - Check `bash "<base dir>/../../setup.sh" --key-status`. If it prints `KEY_OK`, skip.
   - Otherwise explain in two lines: APIMart generates images and videos; create a key at apimart.ai → API keys; it is stored only on this computer at `~/.pixelpop/credentials.env`.
   - Recommended: ask the person to run, in their own terminal, `bash "<plugin>/setup.sh" --set-key` (it reads the key without echoing it). If they prefer to paste the key in the chat, save it with `bash "<plugin>/setup.sh" --set-key-stdin` passing it on stdin. Never write the key into the project, git, logs or any other file.
   - Without a key everything else still works (strategy, copy, scripts, editing recorded video).
4. **Project**: if the current folder has no `.pixelpop/`, offer `/brand` now.
5. **Smoke test** (only for installed parts): a dry-run of the image provider; if the video plugin is installed, a 5 s test render with one effect and captions using a generated test clip (`ffmpeg -f lavfi -i testsrc2=size=1080x1920:rate=30 -t 5`). Look at a control still yourself.
6. **Report**: a short table `Part · Status · What to do`, in the person's language.

## Known fixes (apply silently if they happen)
- Render fails downloading Chrome → the video plugin's `setup.sh` already falls back to an installed Chrome/Chromium or `@sparticuz/chromium`; if it still fails, run it again with `--fix-browser`.
- Transcription model download blocked → video `setup.sh --fix-whisper` switches to Parakeet (sherpa-onnx).
- Object tracking (SAM 2.1) not installed → warn before using pixelate / magnify / spotlight / track-label.
