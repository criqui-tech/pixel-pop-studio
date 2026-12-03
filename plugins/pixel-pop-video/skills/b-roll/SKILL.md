---
name: b-roll
description: "Inserts B-roll over the main video (picture only, the voice keeps playing): from the project's footage, the brand's photos, or AI-generated clips, placed on the words that need illustrating. Use it with /b-roll, or when someone asks for B-roll, cutaways, supporting footage or to make a talking-head video less static."
---

# /b-roll



## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Warnings starting with `WARN_` are informational (the engine falls back automatically).
2. Read `~/.pixelpop/engine/EDITOR.md` and follow its flow. Read the brand style from `.pixelpop/design-system.md` in the project (see EDITOR.md "Style").

## Flow
1. Transcribe and mark abstract claims, numbers, products, places and actions: those are B-roll moments (every 5–10 s in long videos, 1–3 per 30 s short).
2. Source in this order: project footage (`content/raw/broll`, `.pixelpop/assets/photos`), then AI-generated clips (`/video-generate` rules, **cost gate**), never stock ripped from the internet.
3. Add to the timeline (`assemble.mjs`) as `broll` entries: 1.5–3 s each, never over the hook unless it *is* the visual hook, never over a face-to-camera CTA.

```json
"broll": [{"src": "raw/broll/producto.mp4", "at": 6.2, "duration": 2.4, "in": 1.0, "fit": "cover"}]
```
Still images work as clips too (`{"image": "...", "duration": 2, "motion": "push-in"}`) when they replace the main shot.
