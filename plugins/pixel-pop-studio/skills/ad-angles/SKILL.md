---
name: ad-angles
description: Turns an ad brief (offer, audience, budget, target CPA or ROAS, ticket) into paid-social creative - angles, hooks, scripts and variant matrices for Meta and TikTok ads - then produces the variants with /generate and the video engine. It does not connect to or manage ad accounts. Use with /ad-angles, or when someone asks for ad creatives, ad angles, creative testing, anuncios, pauta, or variations for Meta/TikTok ads.
---

# /ad-angles

## First
1. Read `<base dir>/../../STUDIO.md` and apply the **brand gate** (needs `brand.md`, `voice.md`).
2. Read from `<base dir>/../../knowledge/`: `hooks.md`, `ctas.md`, `platform-specs.md`, `copyright.md`, the brand's sector in `sectors.md`; the latest `content/research/` file if it exists.

## Ask (one message)
- Offer (what exactly, price/ticket, real deadline or scarcity if any), landing/DM/WhatsApp destination.
- Audience and stage (cold / warm / retargeting), city/country.
- Platform(s) and placements; budget and target **CPA or ROAS** if known; what worked before.
- Assets available: real footage, photos, testimonials (with permission), UGC creators.

## Build
1. **Angles (5–8)**: each = audience pain or desire + promise + proof. Mix: problem/solution, result/before-after, testimonial, objection-killer (price, trust, time), comparison, founder/behind the scenes, offer/urgency (only if real). Events: "tu fecha libre", "cero estrés el día", "lo que incluye", corporate "logística sin sorpresas".
2. For each angle: **3 hooks** (verbal + on-screen text + visual), a 15–30 s script (hook → problem → proof → offer → one CTA), primary text and headline.
3. **Variant matrix** to test: angle × hook × format (9:16 video, 4:5 video, static, carousel). Start with 3 angles × 3 hooks; change one variable at a time.
4. Rules: TikTok ads are video; first 3 s carry the hook; captions on; no fake testimonials, no invented numbers or claims; licensed music only; follow platform ad policies for the sector.
5. Testing guidance: run variants until each has enough spend to judge (≈2–3× the target CPA), keep winners, iterate hooks first. Present this as guidance, not a guarantee.

## Output
- `content/pieces/YYYY-MM-DD-ads-<slug>/brief.md` (angles, scripts, matrix) and `prompts.json` for AI visuals.
- Then produce: statics via `/post`, AI clips via `/generate` / `/video-generate`, edits of real footage via `/video-edit` (pixel-pop-video). Show costs before generating.
