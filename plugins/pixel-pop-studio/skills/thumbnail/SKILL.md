---
name: thumbnail
description: 'Create a high-contrast YouTube (or podcast/course) thumbnail: 2–5 word headline, one clear subject, brand colors, readable at small size and clear of the timestamp area. Use when the user asks for a thumbnail, miniatura, or video cover image.'
---

# /thumbnail — YouTube thumbnail

## Non-negotiable rules
1. **Brand first.** Read `.pixelpop/brand.md`, `voice.md`, `design-system.md`, `config.json`. If `voice.md` or `design-system.md` is missing, stop and offer `/brand`. Never invent colors, fonts, logos, prices, figures, dates, contact details, testimonials or claims.
2. **Ask format and size FIRST** — always, before any copy or prompt, even if it seems obvious. Offer the presets below (pre-select the `config.json` default if any) plus "custom W×H", and wait for the answer.
3. **Copyright gate before generating:** no third-party characters, logos, brands or products; no "in the style of <living artist>" (describe the qualities instead); no real-person likeness; licensed fonts only (from `.pixelpop/assets/fonts`). Follow `knowledge/copyright.md`. Say in the plan that the check passed and what you changed.
4. **Brand voice for all on-image copy** (`voice.md` + `knowledge/copywriting.md`, `hooks.md`, `ctas.md`): headline ≤ 7 words, one idea, one CTA. Content in the brand language (default Spanish).
5. **Plan + cost before spending:** run `pixelpop gen … --dry-run`, show format, copy, visual prompt, model, count and estimated cost; generate with `--yes` only after the user's explicit yes to that plan. Compositing/re-rendering is free and needs no approval.

Full step-by-step (tool paths, prompt rules, commands, QA): `${CLAUDE_PLUGIN_ROOT}/compose/IMAGE-WORKFLOW.md` — read it before starting.

## Format and size presets (ask first)
`yt-thumbnail` 1280×720 (default; the bottom-right corner is kept clear for the timestamp) · custom W×H for other platforms.

## Flow
1. Rules 1–2 (brand check, ask platform/size).
2. Ask for the video title/topic and (if any) the hook from `/script`. The thumbnail text must **complement** the title, not repeat it: 2–5 words, one accent word (`*word*`), curiosity or a concrete outcome — no clickbait the video doesn't deliver.
3. Subject: the creator's own photo (preferred — ask for it, ideally an expressive face on a plain background) or a generic AI visual. Never a celebrity or a recognizable real person, never third-party logos/characters.
4. Visual prompt: subject on the right half, bold lighting, strong color contrast with the brand palette, empty left half for text, no text in the image. Copyright gate → dry-run → plan + cost → approval → generate.
5. `compose.json` with `"template": "thumbnail"` (`text_right` to adjust text width, `uppercase`) → render → also look at it downscaled (≈ 320 px wide): must still read in under a second → fix.
6. Offer 2 variants (different headline or framing) for A/B testing if the user wants.

## Output
`content/pieces/<YYYY-MM-DD-slug>/` → `brief.md`, `copy.md`, `prompts/`, `prompts.json` (prompt, model, seed, cost — written by `pixelpop`), `assets/` (AI/user images), `compose.json`, `renders/*.png`. Finish by showing the renders, the real cost spent, and suggesting `/review`.
