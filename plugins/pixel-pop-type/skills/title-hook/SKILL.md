---
name: title-hook
description: "Big title at the start of a video that appears word by word, with a key word highlighted in a color box, placed above the face. Use it with /title-hook and a video, or when someone asks for it."
---

# /title-hook

Big title at the start of a video that appears word by word, with a key word highlighted in a color box, placed above the face.

## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; shared with `pixel-pop-video`; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Lines starting with `WARN_` are informational.
2. Read `~/.pixelpop/engine/TYPE.md` and follow its flow: brand, video, moments, plan, control stills, render. Fonts and colors come from the project's `.pixelpop/design-system.md` (TYPE.md "Brand first").

## When to use it
- Text hook = it complements the spoken hook, it doesn't repeat it (rules in `pixel-pop-studio` `knowledge/hooks.md` if installed). Max ~8 words. If the person gives the text, use it as is.
- `emphasize`: the key word (a number, "gratis", "error", "nunca", the benefit).
- `from` = 0.1; `to` = when the first sentence ends (2–4 s).

## Layer
```json
{"effect": "title-hook", "from": 0.1, "to": 2.9, "text": "WhatsApp quiere cobrarte", "emphasize": "cobrarte"}
```
Options: `text`, `emphasize` (one or more words), `y` (0 to 1). The font is the brand's `titleFont`.

Can be combined with any other text of this plugin, and with `pixel-pop-video` effects, in the same plan (see TYPE.md).
