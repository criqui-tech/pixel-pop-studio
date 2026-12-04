---
name: script
description: Writes a production-ready video script — triple hook, engagement zone, but/therefore body, single CTA — with a shot list that marks each shot as recorded, AI-generated or motion graphic, plus on-screen text, B-roll, transitions, SFX and music cues. Decides whether the video is an edit of recorded footage, AI-generated or mixed. Use with /script, or when someone asks for a guion, script, reel idea, storyboard or shot list.
---

# /script

## First
1. Read `STUDIO.md` (two folders above this skill's base directory: `<base dir>/../../STUDIO.md`) and apply its **brand gate**. Requires `brand.md`, `voice.md` and (for the shot list) `design-system.md`.
2. Read `hooks.md`, `storytelling.md`, `ctas.md`, `motion-graphics.md`, `platform-specs.md`.

## Ask (one message)
Platform and format (vertical / horizontal / square), target duration, who appears on camera (or nobody), footage already recorded? (attach or path), AI generation allowed (needs APIMart key; costs credits).

## Write (`content/pieces/<slug>/script.md`)
1. **Header**: goal · audience pain · lens · structure · duration · format & size · CTA type.
2. **Spoken script**: one sentence per line, last line written first, but/therefore beats, loop to the start in short videos. Estimate ~2.5 words/s (Spanish) to fit the duration.
3. **Shot list** table: `# · time · spoken line · source (REC = recorded / GEN = AI-generated / MG = motion graphic / BROLL) · visual description · on-screen text · effect/transition · SFX · music`.
   - GEN shots: write the generation prompt (subject, action, camera move, lighting, palette from design-system, duration ≤ provider max), passing `copyright.md`.
   - REC shots: filming notes (framing, headroom for captions, action for the visual hook).
   - Short videos follow the short-video structure in `storytelling.md` (hook → connector with an open loop by ~10 s → 3 blocks keeping 2 loops open → one CTA).
   - Change something on screen every **≤3 s** in shorts (3–5 s in long-form); first 3 s = triple hook; no intro before the hook.
4. **Production path**: all REC → `/video-edit`; all GEN/MG → `/video-generate`; mix → `/video-assemble`. State it.
5. **Music & SFX plan**: mood/BPM for the bed, 4–8 SFX cues for 30 s, where the drop lands.
6. **Caption** for the post (via `copywriting.md`) and filename suggestions.

Show the script + shot list and wait for approval before any generation or editing.
