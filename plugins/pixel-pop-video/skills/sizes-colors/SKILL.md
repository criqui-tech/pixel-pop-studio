---
name: sizes-colors
description: Shows the available sizes and colors of a garment or product in an animated card, marking the sold-out ones. Use it with /sizes-colors and a video, or when someone asks to show sizes, available colors or variants. On-screen text is Spanish by default.
---

# /sizes-colors

Card with the sizes (sold-out ones struck through) and the available colors with their swatches. For clothing, footwear and accessories stores.

## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Warnings starting with `WARN_` are informational (the engine falls back automatically).
2. Read `~/.pixelpop/engine/EDITOR.md` and follow its flow: video, moments, plan, control stills, render. Read the brand style from `.pixelpop/design-system.md` in the project (see EDITOR.md "Style").

## When to use it
- Use it when the person says the sizes or colors ("viene en S, M y L", "en negro y beige"). Only the ones they say or write.
- Colors by name (negro, blanco, beige, café, rojo, azul, verde oliva, rosado… English names like black or navy also work) or with their hex. It lasts 3 to 5 s.

## Layer
```json
{"effect": "sizes-colors", "from": 7.8, "to": 11.0, "title": "Camiseta básica", "sizes": ["S", "M", "L", "XL"], "sold_out": ["XL"], "colors": ["negro", "blanco", "beige"]}
```
Options: `title`, `sizes`, `sold_out`, `colors` (names or `{name, hex}`), `y`, `sizes_label` / `colors_label` (section headings, default "TALLAS" / "COLORES").

Can be combined with any other effect in the pack in the same plan (see EDITOR.md).
