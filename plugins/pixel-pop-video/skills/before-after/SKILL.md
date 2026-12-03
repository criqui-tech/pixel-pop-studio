---
name: before-after
description: Shows a before and after on a split screen with a sliding bar, using two moments of the same video or two photos or videos the person provides. Use it with /before-after and a video, or when someone asks to compare the before and after of a result. On-screen text is Spanish by default.
---

# /before-after

Before and after with a sliding bar: the before image and the after image split the screen and a bar reveals them. For beauty, cleaning, remodeling, outfit or editing results.

## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Warnings starting with `WARN_` are informational (the engine falls back automatically).
2. Read `~/.pixelpop/engine/EDITOR.md` and follow its flow: video, moments, plan, control stills, render. Read the brand style from `.pixelpop/design-system.md` in the project (see EDITOR.md "Style").

## When to use it
- Sources: two instants of the same video (`before_at`, `after_at`, in seconds) or two files the person provides (`before_file`, `after_file`: photo or video, with the path relative to the plan or absolute).
- If you use instants of the video, look at control stills to pick the best frame of each moment.
- It lasts 3 to 5 s. It fills the whole screen, so the normal video isn't visible during that stretch.

## Layer
```json
{"effect": "before-after", "from": 12.8, "to": 16.2, "before_at": 0.5, "after_at": 14.0}
```
Options: `before_at` / `after_at` (seconds) or `before_file` / `after_file`, `split`: `"vertical"` (left/right, default) or `"horizontal"` (top/bottom), `static` (true = still images; false = moving), `labels` (default ["ANTES", "DESPUÉS"]).
Colors and fonts come from the plan `style` (see EDITOR.md).

Can be combined with any other effect in the pack in the same plan (see EDITOR.md).
