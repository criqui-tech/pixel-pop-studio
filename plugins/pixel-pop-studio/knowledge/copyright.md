# Copyright & safety rules (apply BEFORE generating anything)

Run this checklist on every image prompt, video prompt, script and audio choice **before** calling a provider or
rendering. If an item fails, rewrite the prompt and tell the user in one line what was changed and why.

## Images and video generation (AI prompts)
- [ ] No third-party **characters, mascots or franchises** (Disney, Marvel, Pokémon, anime characters…).
- [ ] No third-party **logos, brand names, trademarks or packaging** — unless it is the user's own brand (from `.pixelpop/`) or the user confirms they have rights (e.g. a reseller with permission).
- [ ] No "**in the style of <living artist / studio / photographer>**". Describe the style with neutral terms (medium, lighting, palette, era, composition) instead.
- [ ] No **real, identifiable people** (celebrities, politicians, private persons) unless it is the user themself or someone who consented and the user says so. Never generate deceptive or sexualized content of real people.
- [ ] No copyrighted **text, lyrics, quotes, movie stills** or recognizable artworks/photos reproduced.
- [ ] No fake **UI of real apps** presented as genuine, fake receipts, fake reviews, fake testimonials or fake press.
- [ ] Generated **text inside AI images** is avoided: text is composed afterwards with the brand fonts.
- [ ] Health, finance, legal claims: only what the user/brand provides; add disclaimers when the user asks or the platform requires it.

## Fonts
- Only fonts in `.pixelpop/assets/fonts/` (the brand's, assumed licensed) or open-license fonts (OFL/Apache) shipped with the engine.

## Music and sound effects
- Allowed: the user's own audio, files in `library/audio` or `.pixelpop/assets` with a recorded license, CC0, CC-BY (credit added to `credits.md`), sounds synthesized locally (earshot), purchased licenses.
- Online search is Openverse only (`library.py search` / `fetch`): it returns CC0, public-domain and CC-BY audio, records the license, and the credit line of every CC-BY file goes to `credits.md` and to the post description. Prefer CC0.
- Pixabay Content License audio: fine to use inside videos (credit optional), but the raw files are never committed, uploaded or shared; they stay in the person's own library (`~/.pixelpop/library/audio`).
- Forbidden: NC (non-commercial), ND (no derivatives), SA (share-alike) for commercial brand content; anything ripped from YouTube/TikTok/Spotify; "trending sounds" downloaded from platforms (tell the user to add the trending sound inside the app when publishing).
- Every render that uses third-party audio writes/updates `credits.md` in the piece folder.

## Footage and images supplied by the user
- Assume the user owns it. If it visibly contains third-party branded content, logos or people who may not have consented, mention it once.

## Reference videos and style transfer
- Take the grammar (pacing, transitions, layout ideas), never the content, logos, characters, music or exact designs.

## Data honesty
- Never invent prices, discounts, deadlines, numbers, results, testimonials, addresses, phone numbers or links. If missing, **ask**.
