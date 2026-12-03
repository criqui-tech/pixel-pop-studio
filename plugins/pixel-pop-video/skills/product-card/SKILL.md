---
name: product-card
description: Shows a product or outfit card (name, details like size, color or material, and price) with a line pointing at the product in the video. Use it with /product-card and a video, or when someone asks to show the details of a product, garment or outfit. On-screen text is Spanish by default.
---

# /product-card

Product or outfit card: name, details (size, color, material, ingredients) and price, with an animated line coming out of the product. For clothing, beauty, tech or food stores.

## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Warnings starting with `WARN_` are informational (the engine falls back automatically).
2. Read `~/.pixelpop/engine/EDITOR.md` and follow its flow: video, moments, plan, control stills, render. Read the brand style from `.pixelpop/design-system.md` in the project (see EDITOR.md "Style").

## When to use it
- Use it when the person shows or names a product. Take the details from what they say or from what the person writes to you; never invent prices or features.
- If the product is visible, look at a control still and mark its position in `point` (x and y from 0 to 1). If not, leave out `point` and the card places itself next to the face.
- 4 short details max. It lasts 3 to 5 s.

## Layer
```json
{"effect": "product-card", "from": 4.8, "to": 8.0, "title": "Chaqueta denim", "details": ["Tallas S a XL", "100% algodón", "Azul clásico"], "price": "$149.900", "point": {"x": 0.55, "y": 0.62}}
```
Options: `title`, `details` (list), `price` (optional), `point` (`x`, `y` from 0 to 1; optional), `y` (0 to 1 to pin the height when there is no `point`).
Colors and fonts come from the plan `style` (see EDITOR.md).

Can be combined with any other effect in the pack in the same plan (see EDITOR.md).
