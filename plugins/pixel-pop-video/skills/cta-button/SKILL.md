---
name: cta-button
description: Adds a call-to-action button that pops in, pulses and gets tapped, ideal at the end of a video. Three kinds - WhatsApp (green chat button with the number), link (link icon with the URL) or phone (call icon with the number). Use it with /cta-button and a video, or when someone asks for a CTA, call to action, WhatsApp button, link button, "escríbenos" or "llámanos". On-screen text is Spanish by default.
---

# /cta-button

Call-to-action button with a pulse that catches the eye and an animated finger tap. Ideal for closing sales videos. Three kinds:
- `whatsapp`: green button with a chat icon, "Escríbenos por WhatsApp" and the number.
- `link`: button in the brand accent color with a link/arrow icon, "Visita el enlace" and the URL (or the `subtext` instead of the URL).
- `phone`: blue button with a phone icon, "Llámanos" and the number.

## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Warnings starting with `WARN_` are informational (the engine falls back automatically).
2. Read `~/.pixelpop/engine/EDITOR.md` and follow its flow: video, moments, plan, control stills, render. Read the brand style from `.pixelpop/design-system.md` in the project (see EDITOR.md "Style").

## When to use it
- It usually goes at the end: the last 2 to 4 s, or when the person says "escríbenos", "pide el tuyo", "link", "WhatsApp", "llámanos".
- Pick the kind from what the person says: a WhatsApp number → `whatsapp`; a website, store or link in bio → `link`; "llámanos" or a phone line → `phone`.
- Use the text the person says ("Pide el tuyo por WhatsApp"). The number or URL only if the person gives it to you; never invent numbers or URLs. If they mention one but you don't have it, ask.

## Layer
```json
{"effect": "cta-button", "from": 26.5, "to": 30.0, "kind": "whatsapp", "text": "Pídelo por WhatsApp", "number": "300 123 4567"}
```
```json
{"effect": "cta-button", "from": 26.5, "to": 30.0, "kind": "link", "text": "Compra en la tienda", "url": "https://tutienda.com"}
```
Options: `kind` (`"whatsapp"`, `"link"` or `"phone"`; if left out it is `"link"` when there's a `url` and no `number`, otherwise `"whatsapp"`), `text` (default per kind: "Escríbenos por WhatsApp", "Visita el enlace", "Llámanos"), `number` (whatsapp and phone, optional), `url` (link; shown without `https://`), `subtext` (optional, for example "Envíos a todo el país"; in `link` it replaces the URL on screen), `color` (green for whatsapp, blue for phone and the style accent for link by default), `y`.
Colors and fonts come from the plan `style` (see EDITOR.md).

Can be combined with any other effect in the pack in the same plan (see EDITOR.md).
