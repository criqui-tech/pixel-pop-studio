---
name: animated-text
description: "Free on-screen text with one of 9 entrance animations: typewriter, slide, bounce, wave, blur, mask, outline, glitch or kinetic. Use it with /animated-text and a video, or when someone asks for it."
---

# /animated-text

Free on-screen text with one of 9 entrance animations: typewriter, slide, bounce, wave, blur, mask, outline, glitch or kinetic.

## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; shared with `pixel-pop-video`; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Lines starting with `WARN_` are informational.
2. Read `~/.pixelpop/engine/TYPE.md` and follow its flow: brand, video, moments, plan, control stills, render. Fonts and colors come from the project's `.pixelpop/design-system.md` (TYPE.md "Brand first").

## When to use it
- For a phrase that isn't a caption: a tip, a claim, a label. 2–4 s.
- Pick the animation by tone: calm/premium → `mask`, `blur`, `slide`; playful → `bounce`, `wave`; tech → `typewriter`, `glitch`; energetic → `kinetic` (word by word, big), `outline`.
- Neutral animations use the brand heading font; character animations have their own font unless `font` is set.

## Layer
```json
{"effect": "animated-text", "from": 5.0, "to": 8.0, "text": "3 errores al comprar tu carro", "animation": "mask"}
```
Options: `text` (`/` splits lines), `animation`, `font`, `color`, `accent`, `size`, `uppercase`, `background` (typewriter box, true/false), `position` (`top`, `center`) or `y`.

Can be combined with any other text of this plugin, and with `pixel-pop-video` effects, in the same plan (see TYPE.md).
