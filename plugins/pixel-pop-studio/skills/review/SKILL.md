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
- **Retention** (video): for shorts, read `plan.json` (and the cut list from `cut-silences` if any) and list every gap >3 s without a visual change — propose a concrete punch-in, `keyword`, B-roll or angle change for each; flag a dead start (silence, intro or logo before the hook), graphic overload (>1 entering per second or >2 on screen), outdated styles or over-saturation.
- **Plan mix** (if reviewing a `content/plans/` file): the checks in `content-types.md` (no goal <10%, sales ≤30% except launches, ≥1 series, trend pieces with publish-by dates).
- **Video extras** (if rendered): look at control stills (extract with ffmpeg every ~2 s): faces not covered, text inside safe zones, no graphic overlaps, loudness ≈ −14 LUFS (`ffmpeg -i f -af ebur128 -f null -`).

## Output
Score table · top 3 fixes (concrete rewrites, not advice) · verdict: publish / fix first. Offer to apply the fixes.
