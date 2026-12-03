---
name: collage-halftone
description: Turns the person into a cut-out of printed halftone paper over kraft paper, with a white border, torn papers and stop-motion movement. Use it with /collage-halftone and the video, or when someone asks for a collage, halftone, paper cut-out, kraft or zine style. Content is Spanish by default.
---

# /collage-halftone

Collage style: the cut-out person as black-and-white printed paper with halftone dots, a white scissor-cut border and shadow, over kraft paper with torn colored papers. It moves in jumps, like stop motion. Optional: a title in cut-out letters.

## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Warnings starting with `WARN_` are informational (the engine falls back automatically).
2. Read `~/.pixelpop/engine/EDITOR.md` and follow its flow: video, moments, plan, control stills, render. Read the brand style from `.pixelpop/design-system.md` in the project (see EDITOR.md "Style").

## When to use it
- Use it on an impact moment or the intro (2 to 5 s). Not for the whole video: it covers the original background.
- Works best with the person alone and well lit. Whatever they hold may look cut off.
- `title`: 2 to 4 words.

## Layer
```json
{"effect": "collage-halftone", "from": 1.0, "to": 4.0, "title": "WhatsApp cobra"}
```
Options: `title`, `paper` (kraft color), `ink` (dark color), `accent` (torn paper color).

Can be combined with any other effect in the same plan (see EDITOR.md).
