---
name: flyer
description: 'Create an event, promotion or announcement flyer for digital sharing (WhatsApp, Instagram) or print (A4, US Letter at 300 dpi), with a hero image, headline, key details and one CTA in the brand design system. Use when the user asks for a flyer, volante, afiche, poster or promo sheet.'
---

# /flyer — digital or print flyer

## Non-negotiable rules
1. **Brand first.** Read `.pixelpop/brand.md`, `voice.md`, `design-system.md`, `config.json`. If `voice.md` or `design-system.md` is missing, stop and offer `/brand`. Never invent colors, fonts, logos, prices, figures, dates, contact details, testimonials or claims.
2. **Ask format and size FIRST** — always, before any copy or prompt, even if it seems obvious. Offer the presets below (pre-select the `config.json` default if any) plus "custom W×H", and wait for the answer.
3. **Copyright gate before generating:** no third-party characters, logos, brands or products; no "in the style of <living artist>" (describe the qualities instead); no real-person likeness; licensed fonts only (from `.pixelpop/assets/fonts`). Follow `knowledge/copyright.md`. Say in the plan that the check passed and what you changed.
4. **Brand voice for all on-image copy** (`voice.md` + `knowledge/copywriting.md`, `hooks.md`, `ctas.md`): headline ≤ 7 words, one idea, one CTA. Content in the brand language (default Spanish).
5. **Plan + cost before spending:** run `pixelpop gen … --dry-run`, show format, copy, visual prompt, model, count and estimated cost; generate with `--yes` only after the user's explicit yes to that plan. Compositing/re-rendering is free and needs no approval.

Full step-by-step (tool paths, prompt rules, commands, QA): `${CLAUDE_PLUGIN_ROOT}/compose/IMAGE-WORKFLOW.md` — read it before starting.

## Format and size presets (ask first)
`flyer-digital` 1080×1350 (WhatsApp/IG) · `ig-portrait` 1080×1350 · `pinterest` 1000×1500 · `flyer-a4` 2480×3508 (print, 300 dpi) · `flyer-letter` 2550×3300 (print, 300 dpi). For print, ask whether the print shop needs bleed (add it with a custom size, e.g. +36 px per side for 3 mm).

## Flow
1. Rules 1–2 (brand check, ask digital vs print and size).
2. Collect the facts **from the user only**: what, date, time, place, price/offer, how to sign up or buy, deadline. Do not invent or "round" any of them; if something is unknown, leave it out or ask. Urgency/scarcity only if real.
3. Copy in the brand voice: kicker (type of event/offer), headline ≤ 7 words, one-line body, `details` (2–3 label/value pairs), one CTA, handle/contact from `config.json`.
4. Hero visual: user's photo or AI image (text-free, subject centered, no logos). Copyright gate → dry-run → plan + cost → approval → generate.
5. `compose.json` with `"template": "flyer"` (`image`, `details`, `image_height` %) → render → inspect at 100 % → fix. For print, mention the PNG is RGB at 300 dpi; offer a PDF if the print shop needs one.

## Output
`content/pieces/<YYYY-MM-DD-slug>/` → `brief.md`, `copy.md`, `prompts/`, `prompts.json` (prompt, model, seed, cost — written by `pixelpop`), `assets/` (AI/user images), `compose.json`, `renders/*.png`. Finish by showing the renders, the real cost spent, and suggesting `/review`.
