---
name: post
description: 'Create a single social media image post (Instagram, Facebook, LinkedIn, X, Pinterest feed) with on-brand copy composed over an optional AI-generated or user-supplied visual. Use when the user asks for a post, feed image, publicación, imagen para Instagram/LinkedIn, or a single static graphic.'
---

# /post — single image post

## Non-negotiable rules
1. **Brand first.** Read `.pixelpop/brand.md`, `voice.md`, `design-system.md`, `config.json`. If `voice.md` or `design-system.md` is missing, stop and offer `/brand`. Never invent colors, fonts, logos, prices, figures, dates, contact details, testimonials or claims.
2. **Ask format and size FIRST** — always, before any copy or prompt, even if it seems obvious. Offer the presets below (pre-select the `config.json` default if any) plus "custom W×H", and wait for the answer.
3. **Copyright gate before generating:** no third-party characters, logos, brands or products; no "in the style of <living artist>" (describe the qualities instead); no real-person likeness; licensed fonts only (from `.pixelpop/assets/fonts`). Follow `knowledge/copyright.md`. Say in the plan that the check passed and what you changed.
4. **Brand voice for all on-image copy** (`voice.md` + `knowledge/copywriting.md`, `hooks.md`, `ctas.md`): headline ≤ 7 words, one idea, one CTA. Content in the brand language (default Spanish).
5. **Plan + cost before spending:** run `pixelpop gen … --dry-run`, show format, copy, visual prompt, model, count and estimated cost; generate with `--yes` only after the user's explicit yes to that plan. Compositing/re-rendering is free and needs no approval.

Full step-by-step (tool paths, prompt rules, commands, QA): `${CLAUDE_PLUGIN_ROOT}/compose/IMAGE-WORKFLOW.md` — read it before starting.

## Format and size presets (ask first)
`ig-portrait` 1080×1350 (default for IG/FB feed) · `ig-square` 1080×1080 · `ig-landscape` 1080×566 · `linkedin-post` 1200×1200 · `linkedin-portrait` 1080×1350 · `x-post` 1600×900 · `pinterest` 1000×1500 · `story` 1080×1920 (if they really want vertical, suggest `/story-frame`).

## Flow
1. Rules 1–2 (brand check, ask format/size).
2. Ask (or take from the brief/content plan) the goal, the message and whether to use: their own photo, an AI-generated visual, or a typographic design (no image).
3. Write 2–3 headline options + optional kicker, body (≤ 2 short sentences) and one CTA in the brand voice; recommend one.
4. Pick the layout so text never covers the subject: `bottom` (default), `top`, `center` (typographic), and theme `image` / `brand` / `light`.
5. Visual prompt (text-free, negative space for the text block, brand palette) → copyright gate → dry-run → plan + cost → approval → generate.
6. `compose.json` with `"template": "post"` → render → inspect PNG → fix until clean.
7. Caption for the post in `copy.md` (voice, one CTA, hashtags only if the brand uses them).

## Output
`content/pieces/<YYYY-MM-DD-slug>/` → `brief.md`, `copy.md`, `prompts/`, `prompts.json` (prompt, model, seed, cost — written by `pixelpop`), `assets/` (AI/user images), `compose.json`, `renders/*.png`. Finish by showing the renders, the real cost spent, and suggesting `/review`.
