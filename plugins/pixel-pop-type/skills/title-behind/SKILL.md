---
name: title-behind
description: "Giant title behind the person: the person stays in front of the text (cutout, no green screen). Great for the opening hook. Use it with /title-behind and a video, or when someone asks for it."
---

# /title-behind

Giant title behind the person: the person stays in front of the text (cutout, no green screen). Great for the opening hook.

## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; shared with `pixel-pop-video`; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Lines starting with `WARN_` are informational.
2. Read `~/.pixelpop/engine/TYPE.md` and follow its flow: brand, video, moments, plan, control stills, render. Fonts and colors come from the project's `.pixelpop/design-system.md` (TYPE.md "Brand first").

## When to use it
- At the start (0.1 s to the end of the first sentence) or on a key phrase. 1–3 short words; `/` splits lines (`"TRES/ERRORES"`).
- Keep it to 2–4 s and don't stack camera effects on the same span (the cutout must match the frame).

## Layer
```json
{"effect": "title-behind", "from": 0.1, "to": 2.6, "text": "Glow Skin"}
```
Options: `text`, `font` (default anton), `color`, `accent_line` (index of the line painted in the highlight color), `size`, `char_width` (0.53, raise it if a wide font overflows), `uppercase`, `y`.

Can be combined with any other text of this plugin, and with `pixel-pop-video` effects, in the same plan (see TYPE.md).
