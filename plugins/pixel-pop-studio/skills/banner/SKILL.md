---
name: banner
description: 'Create profile/cover banners and web or display ad banners (YouTube channel art, LinkedIn, X header, Facebook cover, website hero, display ads) respecting each platform''s safe zones and the brand design system. Use when the user asks for a banner, header, portada, cover, or ad banner.'
---

# /banner — profile covers and ad banners

## Non-negotiable rules
1. **Brand first.** Read `.pixelpop/brand.md`, `voice.md`, `design-system.md`, `config.json`. If `voice.md` or `design-system.md` is missing, stop and offer `/brand`. Never invent colors, fonts, logos, prices, figures, dates, contact details, testimonials or claims.
2. **Ask format and size FIRST** — always, before any copy or prompt, even if it seems obvious. Offer the presets below (pre-select the `config.json` default if any) plus "custom W×H", and wait for the answer.
3. **Copyright gate before generating:** no third-party characters, logos, brands or products; no "in the style of <living artist>" (describe the qualities instead); no real-person likeness; licensed fonts only (from `.pixelpop/assets/fonts`). Follow `knowledge/copyright.md`. Say in the plan that the check passed and what you changed.
4. **Brand voice for all on-image copy** (`voice.md` + `knowledge/copywriting.md`, `hooks.md`, `ctas.md`): headline ≤ 7 words, one idea, one CTA. Content in the brand language (default Spanish).
5. **Plan + cost before spending:** run `pixelpop gen … --dry-run`, show format, copy, visual prompt, model, count and estimated cost; generate with `--yes` only after the user's explicit yes to that plan. Compositing/re-rendering is free and needs no approval.

Full step-by-step (tool paths, prompt rules, commands, QA): `${CLAUDE_PLUGIN_ROOT}/compose/IMAGE-WORKFLOW.md` — read it before starting.

## Format and size presets (ask first)
`yt-banner` 2560×1440 (text only inside the central 1546×423) · `linkedin-banner` 1584×396 (avatar covers bottom-left) · `linkedin-company` 1128×191 · `x-header` 1500×500 (avatar bottom-left) · `fb-cover` 1640×624 (mobile crops sides) · `web-hero` 1920×1080 · `display-leaderboard` 728×90 · `display-rectangle` 300×250.

## Flow
1. Rules 1–2 (brand check, ask which platform(s) — offer to produce a matching set from one design).
2. Content: brand line or value proposition (≤ 7 words), optional sub-line, handle/URL **only** from `config.json`/`brand.md`, optional CTA (ad banners). Never add contact data that isn't on file.
3. Safe zones come from `presets.json` (`safe` margins) and are applied automatically; tell the user what platform UI will cover (avatar, buttons, mobile crop).
4. Visual: wide, calm background with empty space where the text sits; ratio from the preset's `ai_ratio`. Copyright gate → dry-run → plan + cost → approval → generate (or typographic/brand theme with no cost).
5. `compose.json` with `"template": "banner"` (row layout is chosen automatically for very wide banners) → render each size → inspect → fix.

## Output
`content/pieces/<YYYY-MM-DD-slug>/` → `brief.md`, `copy.md`, `prompts/`, `prompts.json` (prompt, model, seed, cost — written by `pixelpop`), `assets/` (AI/user images), `compose.json`, `renders/*.png`. Finish by showing the renders, the real cost spent, and suggesting `/review`.
