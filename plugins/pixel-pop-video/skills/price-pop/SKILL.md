---
name: price-pop
description: Adds an animated price tag with a discount to a video (old price struck through, new price that rolls, percentage stamp) when the product is mentioned, without covering the face. For beauty and clothing stores, restaurants and any business that sells products. Use it with /price-pop and a video. On-screen text is Spanish by default.
---

# /price-pop

Price tag with a discount: the old price gets struck through, the new one rolls down and a stamp with the percentage drops in. It places itself where it doesn't cover the face.

## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Warnings starting with `WARN_` are informational (the engine falls back automatically).
2. Read `~/.pixelpop/engine/EDITOR.md` and follow its flow: video, moments, plan, control stills, render. Read the brand style from `.pixelpop/design-system.md` in the project (see EDITOR.md "Style").

## Find the prices
- If the person gave you the data in the message, use it as is.
- If not, transcribe and look for each product with a price: "cuesta", "vale", "antes", "ahora", "precio", "mil", "$", "descuento", "promo".
- One layer per product:
  - `product`: short name (about 28 characters max).
  - `before` and `now`: written the way they are in their country (`$89.900`, `$29.99`, `S/ 120`). If there is only one price, it goes in `now` and you leave out `before`.
  - `discount`: if they say it ("30% off"); otherwise it is computed automatically.
  - `note` (optional, 3 words max): "Solo hoy", "Envío gratis", "Últimas unidades".
  - `from` = 0.2 s before they say the product or the price. `to` = `from` + 3 to 4 s (minimum 2.5 s).
- Never invent prices. If one isn't clear in the audio, ask.

## Layer
```json
{"effect": "price-pop", "from": 3.1, "to": 6.8, "product": "Sérum vitamina C", "before": "$89.900", "now": "$59.900", "note": "Solo hoy"}
```
Options: `side`: `"left"` or `"right"` (by default it picks the side with more room), `y` from 0 to 1 to pin the height.
In the control stills also check that the tag doesn't cover the product; if it does, change `side` or `y`.

Can be combined with any other effect in the pack in the same plan (see EDITOR.md).
