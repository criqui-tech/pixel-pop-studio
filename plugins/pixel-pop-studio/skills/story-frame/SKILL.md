---
name: story-frame
description: 'Create a vertical 9:16 frame for Instagram/Facebook Stories, Reels or TikTok covers and YouTube Shorts covers, with text kept inside the platform safe zones and one CTA. Use when the user asks for a story, historia, reel cover, portada de reel, or a vertical static image.'
---

# /story-frame — 9:16 story / reel cover

## Non-negotiable rules
1. **Brand first.** Read `.pixelpop/brand.md`, `voice.md`, `design-system.md`, `config.json`. If `voice.md` or `design-system.md` is missing, stop and offer `/brand`. Never invent colors, fonts, logos, prices, figures, dates, contact details, testimonials or claims.
2. **Ask format and size FIRST** — always, before any copy or prompt, even if it seems obvious. Offer the presets below (pre-select the `config.json` default if any) plus "custom W×H", and wait for the answer.
3. **Copyright gate before generating:** no third-party characters, logos, brands or products; no "in the style of <living artist>" (describe the qualities instead); no real-person likeness; licensed fonts only (from `.pixelpop/assets/fonts`). Follow `knowledge/copyright.md`. Say in the plan that the check passed and what you changed.
4. **Brand voice for all on-image copy** (`voice.md` + `knowledge/copywriting.md`, `hooks.md`, `ctas.md`): headline ≤ 7 words, one idea, one CTA. Content in the brand language (default Spanish).
5. **Plan + cost before spending:** run `pixelpop gen … --dry-run`, show format, copy, visual prompt, model, count and estimated cost; generate with `--yes` only after the user's explicit yes to that plan. Compositing/re-rendering is free and needs no approval.

Full step-by-step (tool paths, prompt rules, commands, QA): `${CLAUDE_PLUGIN_ROOT}/compose/IMAGE-WORKFLOW.md` — read it before starting.

## Format and size presets (ask first)
`story` 1080×1920 (IG/FB Stories, Reels cover, TikTok, Shorts). Safe zones: top 250 px and bottom 340 px stay free of text (profile bar, reply box, captions); reel covers are also cropped to 1080×1350 in the profile grid, so keep the headline in the center.

## Flow
1. Rules 1–2 (brand check, confirm it is a Story, a Reel/TikTok cover or a Shorts cover, and the size).
2. Copy in the brand voice: kicker, headline ≤ 7 words, optional short body, one CTA (for Stories it can be "Responde…", "Vota…", "Link en la historia" — only if they will actually add the sticker/link).
3. If it is a Story sequence, ask how many frames and keep continuity (same theme, numbered kicker "1/3").
4. Visual: vertical, subject in the central band, empty space for text. Copyright gate → dry-run → plan + cost → approval → generate (or brand/typographic theme with no cost).
5. `compose.json` with `"template": "story"` and `"layout": "center|top|bottom"` → render → check safe zones and the 4:5 center crop → fix.

## Output
`content/pieces/<YYYY-MM-DD-slug>/` → `brief.md`, `copy.md`, `prompts/`, `prompts.json` (prompt, model, seed, cost — written by `pixelpop`), `assets/` (AI/user images), `compose.json`, `renders/*.png`. Finish by showing the renders, the real cost spent, and suggesting `/review`.
