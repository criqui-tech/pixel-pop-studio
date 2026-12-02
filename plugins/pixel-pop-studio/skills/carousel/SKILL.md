---
name: carousel
description: 'Create a multi-slide carousel (Instagram, LinkedIn document, Facebook) with visual continuity between slides: cover hook, content slides and a single CTA slide, composed with the brand design system. Use when the user asks for a carousel, carrusel, slides for Instagram/LinkedIn, or a swipeable post.'
---

# /carousel — swipeable carousel with continuity

## Non-negotiable rules
1. **Brand first.** Read `.pixelpop/brand.md`, `voice.md`, `design-system.md`, `config.json`. If `voice.md` or `design-system.md` is missing, stop and offer `/brand`. Never invent colors, fonts, logos, prices, figures, dates, contact details, testimonials or claims.
2. **Ask format and size FIRST** — always, before any copy or prompt, even if it seems obvious. Offer the presets below (pre-select the `config.json` default if any) plus "custom W×H", and wait for the answer.
3. **Copyright gate before generating:** no third-party characters, logos, brands or products; no "in the style of <living artist>" (describe the qualities instead); no real-person likeness; licensed fonts only (from `.pixelpop/assets/fonts`). Follow `knowledge/copyright.md`. Say in the plan that the check passed and what you changed.
4. **Brand voice for all on-image copy** (`voice.md` + `knowledge/copywriting.md`, `hooks.md`, `ctas.md`): headline ≤ 7 words, one idea, one CTA. Content in the brand language (default Spanish).
5. **Plan + cost before spending:** run `pixelpop gen … --dry-run`, show format, copy, visual prompt, model, count and estimated cost; generate with `--yes` only after the user's explicit yes to that plan. Compositing/re-rendering is free and needs no approval.

Full step-by-step (tool paths, prompt rules, commands, QA): `${CLAUDE_PLUGIN_ROOT}/compose/IMAGE-WORKFLOW.md` — read it before starting.

## Format and size presets (ask first)
`ig-portrait` 1080×1350 (default) · `ig-square` 1080×1080 · `linkedin-portrait` 1080×1350 (LinkedIn exports as PDF document: offer to merge the PNGs into a PDF). Also ask the **number of slides** (default 5; Instagram max 10, LinkedIn max 20).

## Flow
1. Rules 1–2 (brand check, ask format/size **and slide count**).
2. Structure (show it as a table before writing final copy):
   - **Slide 1 – cover:** the hook (use `knowledge/hooks.md`, map it to a pain/need from `brand.md`). Must make people swipe; promise a concrete payoff.
   - **Slides 2…N-1 – content:** one idea per slide, ≤ 25 words each, "but / therefore" progression (never "and then"), each slide earns the next swipe.
   - **Slide N – CTA:** exactly one CTA chosen by goal (save for utility, share for identity/humor, comment for debate, follow as an invitation — never "sígueme para más").
3. Continuity (deterministic, from `compose/`): one background image spread across all slides (`background.image` at the top level) **or** alternating themes (`brand` cover/CTA, `light` content), the ribbon line that crosses slide edges, counter `n/N`, swipe arrow, numbered content slides. Ask which look they prefer if the brand has no precedent.
4. AI visuals: usually **one** wide background (ratio from the preset, e.g. `4:5` → ask the model for a wide `21:9`/`3:1` image so it spans the slides) or none (typographic). Only generate per-slide images when the content needs them (`slides[i].image`). Copyright gate → dry-run → plan with total cost → approval → generate.
5. `compose.json` with `"template": "carousel"` and `"slides": [...]` → render → read every slide, check continuity and legibility → fix.
6. `copy.md`: slide copy + caption (hook line first, CTA consistent with the last slide).

## Output
`content/pieces/<YYYY-MM-DD-slug>/` → `brief.md`, `copy.md`, `prompts/`, `prompts.json` (prompt, model, seed, cost — written by `pixelpop`), `assets/` (AI/user images), `compose.json`, `renders/*.png`. Finish by showing the renders, the real cost spent, and suggesting `/review`.
