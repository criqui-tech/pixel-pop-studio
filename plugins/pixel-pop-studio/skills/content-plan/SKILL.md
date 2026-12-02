---
name: content-plan
description: Builds a content calendar by pillars and platforms where every piece has a brief, hook, format, single CTA and ready-to-use image prompts. Use with /content-plan, or when someone asks for a content calendar, a monthly/weekly plan, a content strategy or a posting schedule.
---

# /content-plan

## First
1. Read `STUDIO.md` (two folders above this skill's base directory: `<base dir>/../../STUDIO.md`) and apply its **brand gate**. Requires `brand.md` and `voice.md`.
2. Read `hooks.md`, `ctas.md`, `platform-specs.md` and `copyright.md`. Use the latest `content/research/` file if it exists (offer `/research` if there is none and the person wants data-driven ideas).

## Ask (one message)
Period (week / month), platforms, pieces per week per platform, mix of formats (reels, carousels, posts, stories, long video), key dates/launches/offers (real data only), recorded footage available or AI-generated.

## Build
- Balance pillars and goals: ~40% reach (share/save CTAs), ~40% trust (education, proof, stories), ~20% sales (conversion CTAs). Adjust to the person's goal.
- Rotate hook types (no type more than twice per week) and CTA types (keyword CTAs max 2–4 per month).
- Each piece row: date · platform · format & size · pillar · goal · topic/angle · hook (verbal + text + visual) · CTA · production path (image / recorded video / AI video / mixed) · assets needed.
- For every visual piece, write **image prompts** now (provider-agnostic): subject, composition, setting, lighting, lens/camera, palette (from design-system hex), mood, negative prompt; **no text inside the image** (text is composed later); pass the `copyright.md` checklist.

## Output
- `content/plans/YYYY-MM-plan.md`: overview, pillar mix, calendar table.
- `content/pieces/YYYY-MM-DD-slug/brief.md` + `prompts.json` for each piece (`{"pieces":[{"id","use","prompt","negative","size","provider":null}]}`).
- Show the calendar table and wait for approval before creating the piece folders.
