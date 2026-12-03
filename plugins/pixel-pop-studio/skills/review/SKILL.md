---
name: review
description: Quality review of a content piece (script, copy, image or rendered video) against hook, storytelling, CTA, copywriting, brand, platform and copyright rules, with a score and concrete fixes. Use with /review, or when someone asks to check, review, audit or improve a post, reel, carousel or script before publishing.
---

# /review

## First
1. Read `STUDIO.md` (two folders above this skill's base directory: `<base dir>/../../STUDIO.md`) and apply its **brand gate**.
2. Read the knowledge files that apply to the piece type.

## Checklist (score each 1–10, fix anything < 8)
- **Hook**: promise clear in ≤3 s / first slide; triple hook for video; no banned openers; tied to a real pain.
- **Engagement zone** present (video).
- **Story**: but/therefore beats; rhythm; strong last line; loop (short video).
- **CTA**: exactly one, matches goal, well placed.
- **Copy**: brand voice (`voice.md`), length limits, no clichés, spelling/accents, names and brands correct.
- **Brand**: only design-system colors and fonts, logo rules, contrast ≥ 4.5:1.
- **Platform**: exact size, safe zones, duration, captions readable muted.
- **Copyright & honesty**: `copyright.md` checklist; no invented data; audio licensed and credited.
- **Video extras** (if rendered): look at control stills (extract with ffmpeg every ~2 s): faces not covered, text inside safe zones, no graphic overlaps, loudness ≈ −14 LUFS (`ffmpeg -i f -af ebur128 -f null -`).

## Output
Score table · top 3 fixes (concrete rewrites, not advice) · verdict: publish / fix first. Offer to apply the fixes.
