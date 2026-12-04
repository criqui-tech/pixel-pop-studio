---
name: brand
description: Creates or updates the project's brand context in .pixelpop/ (brand profile, tone and voice, design system, config). Extracts the design system automatically from the project (Tailwind, CSS variables, tokens, brand book) and interviews for voice. Use with /brand, on first use in a project, or when someone wants to set or change brand colors, fonts, voice, audience, handles or offers.
---

# /brand

Builds `.pixelpop/` — the only place where brand style and voice live. Pixel Pop Studio never ships brand data.

## First
1. Read `<base dir>/../../STUDIO.md` (skip the brand gate: this skill creates it).
2. If `.pixelpop/` does not exist, copy the template: the plugin ships it at `<base dir>/../../templates/.pixelpop/` (copy the whole folder into the project root).

## 1. Extract before asking
Search the project (and any folder or files the person points to) and fill what you can:
- **Design system**: `tailwind.config.*` (theme colors, fontFamily), CSS custom properties (`--color-*`, `--font-*`), `tokens.json` / Style Dictionary, `theme.ts`, Figma exports, `brand*.pdf` / brand book, `public/` or `assets/` logos and fonts, website `<head>` (Google Fonts links), an existing `DESIGN.md`.
- **Brand**: README, landing page copy, about pages, product data, pricing pages.
- **Voice**: existing captions, blog posts, website copy — infer register, person (tú/usted), emoji use.
- If the person gives a website URL or social profile, read it (web fetch) to infer palette, typography and tone.
Copy found logo and font files into `.pixelpop/assets/` and reference them.

## 2. Interview only for gaps
Ask in **at most 3 short rounds**, with options where possible:
1. Business, **sector and subsector** (offer `produccion-eventos` first; see `knowledge/sectors.md` for the list), offer and **real** prices, audience, city/country and where they operate, platforms and handles, content language (default Spanish).
   - If the sector is **event production**: event types they produce, typical event size, cities, whether they can show clients/guests/venues (and if contracts require approval), vendors they work with, how they want to handle prices (show ranges / "cotiza" only), and their booking season.
2. The **10 pains/needs** of the audience (offer a draft list for them to edit), pillars, proof they can use.
3. Voice: 3–5 adjectives, "we are / we are not", tú/usted, emojis, banned words; ask for 3 real examples of posts they like.

## 3. Write and confirm
- Fill `brand.md`, `voice.md`, `design-system.md`, `config.json` (keep the template structure; hex colors; font file names).
- Show a one-screen summary (palette swatches as hex list, fonts, voice adjectives, pillars) and ask for corrections.
- Suggest adding `.pixelpop/` to the project's git (it is safe; it contains no secrets).

## Personal-brand mode
When the brand is a person (creator, consultant, the founder as the face, an event planner known by name), also fill the **Personal brand** section of `brand.md`:
- The test: **promise** (what you always deliver), **proof** (results/reputation you can show), **audience** (who you attract), **referral** (why people recommend you when you're not there). A personal brand is not followers, a logo or "talking about yourself".
- Positioning: where, for whom, which niche, what problem you solve, what makes you different; values; one-line story.
- Pillars: authority, trust, connection.
- Profile mix (from `content-types.md`): influencer/creator, service provider, product business (the owner appears at launches/anniversaries/openings, not necessarily daily), and 3–5 recurring faces (UGC, team, founder) — not 20.
- A **90-day plan**: days 1–30 define and test the brand; 31–60 ~50% reach content; 61–90 balance authority and sales.
Offer `/media-kit` if they do collaborations.

## Update mode
If `.pixelpop/` exists, change only what the person asks and show a diff-style summary of what changed.
