---
name: content-plan
description: The heart of Pixel Pop Studio - builds a content calendar and production plan from fresh research (trend, competitor, audience and calendar agents), the person's idea bank and the sector playbook (event production first), balancing reach, community, authority and sales, with recurring series, batch shoot days, repurposing, a single CTA per piece and ready-to-use image prompts. Use with /content-plan, or when someone asks for a content calendar, a monthly or weekly plan, a content strategy, a posting schedule or "planifica mi mes".
---

# /content-plan

Planning is the core of this plugin: a good plan makes every later piece easy. Take the time to do it well.

## First
1. Read `<base dir>/../../STUDIO.md` (sections 1, 2b, 2c) and apply its **brand gate**. Requires `brand.md` and `voice.md`.
2. Read from `<base dir>/../../knowledge/`: the brand's sector in `sectors.md` (event production in full), `content-types.md`, `hooks.md`, `ctas.md`, `platform-specs.md` (formats + algorithms), `copyright.md`.
3. Gather the inputs that already exist:
   - latest `content/research/` file — if it is older than ~30 days or missing, run the research agents now (STUDIO.md 2b: all four in parallel) unless the person declines;
   - latest `content/trends/` file — if older than ~7 days and the period starts within 2 weeks, launch `trend-scout` + `calendar-scout`;
   - `content/ideas.md` — ideas with status `nueva`/`aprobada`, highest score first;
   - previous plans in `content/plans/` (continue series, avoid repeating topics);
   - for event production: upcoming events in `content/events/` and any the person mentions.

## Ask (one message, with options; skip what is known)
- Period (week / month / quarter) and start date.
- Platforms and pieces per week per platform (suggest a realistic number for their team: e.g. 3 reels + 2 carousels + daily stories).
- Main goal this period (grow / build trust / sell / launch / fill dates), and the profile (business with product, service business, personal brand, events producer).
- Real key dates, launches, offers, **events they will produce** (type, date, permission to show), and ideas they want in.
- What can they record (team, shoot days, events) vs. what must be AI or image.

## Build
1. **Strategy summary** (5 lines): goal, audience pains to hit, sector focus, the 3–4 pillars of the period.
2. **Goal mix** — tag every piece with one of reach / community / authority / sales (`content-types.md`). Start from the profile's mix in `content-types.md`, adjust to the goal and sector (e.g. event production: heavy authority + community from portfolio and behind the scenes, reach from sector trends, soft sales "agenda tu fecha"). Show the % per goal.
3. **Recurring series** — define 2–3 named series with a fixed format and day (e.g. "Detrás del montaje" every Tuesday, "Antes / el día" after each event, "Pregúntale al productor"). Series build habit and make production predictable.
4. **Sources of each piece** — every piece says where it comes from: idea bank (ID), research angle, trend (with publish-by date), calendar date, event, or series. Prioritize: hard dates and events → trends with deadlines → top-scored ideas → evergreen angles.
5. **Batch production** — group pieces into **shoot days / capture sessions** with a shot list, so one session (or one event) feeds 2–4 weeks. For each event in the period, include its before/during/after pack (see `/event-coverage`) and run that skill for the details if the person wants.
6. **Repurposing** — mark mother pieces (aftermovie, long video, live, big carousel) and list their derivatives (reels, carousel, stories, quotes, thumbnails).
7. **Rotation rules** — no hook type more than twice a week; one CTA per piece; keyword CTAs 1–2 per month (max 4); follow each platform's algorithm notes in `platform-specs.md` (e.g. TikTok: retention first; Instagram: shares > saves > DMs; cross-post ~80% adapting the first seconds and the caption). Stories: plan daily sequences with `/stories`.
8. **Each piece row**: fecha · plataforma · formato y tamaño · serie/pilar · objetivo · tipo de contenido · tema/ángulo · origen (idea/tendencia/fecha/evento) · hook (verbal + texto + visual) · CTA · ruta de producción (grabado / IA / imagen / mixto) · sesión de grabación · assets necesarios · vigencia (if trend).
9. **Image prompts** for every visual piece (provider-agnostic): subject, composition, setting, lighting, lens/camera, palette (design-system hex), mood, negative prompt; **no text inside the image**; pass the `copyright.md` checklist. For events, prefer real footage/photos of the brand's events; AI only for concept visuals, never to fake an event that didn't happen.

## Output
- `content/plans/YYYY-MM-plan.md` (brand language): strategy summary · goal mix · series · calendar table · shoot days with shot lists · repurposing map · KPIs to watch (per platform, from `platform-specs.md`) · sources used (research/trends/ideas files).
- After approval: `content/pieces/YYYY-MM-DD-slug/brief.md` + `prompts.json` for each piece (`{"pieces":[{"id","use","prompt","negative","size","provider":null}]}`), and update `content/ideas.md` statuses to `en plan`.
- Show the calendar table and the goal mix, and wait for approval before creating the piece folders. Then offer the next step: `/event-coverage` for upcoming events, `/stories` for the daily stories, `/script` or `/post` for the first pieces.
