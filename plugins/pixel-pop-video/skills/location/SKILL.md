---
name: location
description: "Shows a business location: an illustrated mini map with the route and a pin, name, address and hours. Use it with /location and a video, or when someone asks to show where the place is, the address, how to get there or the opening hours. On-screen text is Spanish by default."
---

# /location

Location card: an illustrated mini map where the route is drawn and a pin drops, with the business name, the address and the hours. For restaurants, physical stores and local services.

## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Warnings starting with `WARN_` are informational (the engine falls back automatically).
2. Read `~/.pixelpop/engine/EDITOR.md` and follow its flow: video, moments, plan, control stills, render. Read the brand style from `.pixelpop/design-system.md` in the project (see EDITOR.md "Style").

## When to use it
- Use it when the person says where they are or invites people over ("estamos en…", "ven a visitarnos").
- The address and hours only if the person says them or writes them to you; never invent them. The map is illustrative, not a real map.
- It lasts 3 to 5 s.

## Layer
```json
{"effect": "location", "from": 16.3, "to": 19.5, "name": "Café La Esquina", "address": "Cra. 7 #23-45, Pereira", "hours": "Abierto hoy · 7 a.m. – 8 p.m."}
```
Options: `name`, `address`, `hours` (all optional), `y`.
Colors and fonts come from the plan `style` (see EDITOR.md).

Can be combined with any other effect in the pack in the same plan (see EDITOR.md).
