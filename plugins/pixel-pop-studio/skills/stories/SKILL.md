---
name: stories
description: Plans Instagram/Facebook story sequences that sell - picks the recipe by how many stories the person will post (1, 2, 3, 4 or a 5–10 "series" through the day) - hook, interaction (poll, question, reply-with-a-word), proof and offer with link - and then produces each frame with /story-frame or the video engine. Use with /stories, or when someone asks for historias, stories that sell, a story sequence, or what to post in stories today.
---

# /stories

Stories are seen by the people closest to buying (current followers). They are ranked mostly by **watch time, replies/DMs and reactions**, not likes. A sequence works like a conversation with a beginning, a middle and an end.

## First
1. Read `<base dir>/../../STUDIO.md` and apply the brand gate (`brand.md`, `voice.md`; `design-system.md` for the frames).
2. Read `<base dir>/../../knowledge/hooks.md`, `ctas.md`, `platform-specs.md` (story safe zones and links) and the brand's sector in `sectors.md`.

## Ask (one message)
Goal (sell an offer / get DMs / book dates / warm up a launch / show an event live), how many stories they can post today (1, 2, 3, 4, 5–10), the real offer and link (or WhatsApp/DM), and whether they will record video or use images.

## Recipes
| Stories | Sequence |
|---|---|
| 1 | Urgency hook + a real person on camera + link sticker; show several products/options in one frame if selling. |
| 2 | 1) cover hook (curiosity or pain) · 2) "Responde **PALABRA** y te envío…" (DM trigger). |
| 3 | 1) hook · 2) interaction (poll, quiz, question sticker, reply-a-word) · 3) offer with link/WhatsApp. |
| 4 | 1) hook · 2) interaction · 3) **proof** (real testimonial, result, client message — only real ones) · 4) offer with link. |
| 5–10 | A **series through the day**, like a TV episode: morning setup (what's happening today) → progress/behind the scenes → a conflict or opinion → interaction → proof → offer → close/teaser for tomorrow. |

For **event production**: before an event (countdown, setup timelapse, "¿adivinas la temática?" quiz, vendors), during (live moments — only with permission, no private location in real time), after (best moment, client reaction, "agenda tu fecha" with link).

## Rules
- First story: no flyer-style graphic; use a person, a real moment or bold text over real footage.
- On-screen text on every video story (many watch muted); keep text inside the safe zones.
- Don't rely only on reposts of feed posts: they get skipped and skips hurt watch time.
- Rotate tactics day to day (don't repeat the same recipe two days in a row); never post the same daily routine every day.
- One CTA for the whole sequence, only at the end (interaction stickers in the middle are not CTAs). Keyword-DM CTAs follow `ctas.md` frequency limits.
- Links only where the platform allows them (IG link sticker; TikTok stories have no links → send to profile/landing).

## Output
`content/pieces/YYYY-MM-DD-stories-slug/stories.md`: table # · objetivo de la historia · tipo (video/foto/texto) · qué se ve · texto en pantalla · sticker/interacción · duración · nota de producción. Then, after approval, produce each frame: images with `/story-frame` (same theme, numbered "1/4"), videos with the `pixel-pop-video` plugin (`/video-edit`), captions with `pixel-pop-type`.
