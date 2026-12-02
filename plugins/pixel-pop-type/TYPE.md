# Pixel Pop typography — guide for Claude

Every `pixel-pop-type` command follows this flow. The person is usually not technical: talk to them in plain, short sentences, in the brand's language (Spanish by default — `.pixelpop/brand.md` may say otherwise). Do all the work yourself and never ask them to run commands.

This plugin shares the engine with `pixel-pop-video` (`~/.pixelpop/engine`). Everything here can go in the **same plan** as the video effects; then one render does both.

## 0. Paths
- `ENGINE` = `~/.pixelpop/engine` (prepared by the plugin's `setup.sh`).
- `PY` = `ENGINE/.venv/bin/python` (Windows: `ENGINE/.venv/Scripts/python.exe`).
- Warnings printed when the Python scripts exit (`Exception ignored…`, `inference_feedback_manager`) are harmless. `WARN_*` lines from `setup.sh` are informational.

## 1. Brand first (fonts and colors)
- Read `.pixelpop/design-system.md` and `.pixelpop/voice.md` in the project. If `design-system.md` is missing, stop and offer `/brand` (plugin `pixel-pop-studio`). Never invent colors or fonts.
- Map the design system to the plan's `style`:

| `style` field | From the design system |
|---|---|
| `accent` | primary brand color (boxes, bars, countdown ring) |
| `sticker` / `stickerText` | highlight color (the spoken word, labels) and the text on it |
| `font` | body font |
| `titleFont` | heading font (also the default for the generic caption styles) |
| `captionFont` | optional: forces one font on every caption style |
| `bg`, `text`, `muted` | card background, main and secondary text |

- **Brand fonts:** put the path of the `.ttf`/`.otf` file (e.g. `".pixelpop/assets/fonts/Brand-Bold.otf"`) in `font`, `titleFont`, `captionFont` or a layer's `font`; `render.mjs` copies it into the engine by itself. If the brand only names a Google Font that is in the library, use its id (see `/fonts`). If it is not in the library and there is no file, ask before downloading anything.
- Respect the design system's do/don't (e.g. "no all caps" → `"uppercase": false`; a calm brand → `minimal`/`elegant` captions, not `retro`).
- The voice decides the **words** (hooks, quotes, poll questions): use `voice.md`. Content in the brand language.

## 2. The video
- Use the video the person attached or named (raw folder in `.pixelpop/config.json`, or a "Material crudo" folder). If there is none, ask for it. Never modify the original.
- If the person also wants video effects, build one plan with both (see `pixel-pop-video` EDITOR.md) or apply effects first and run this plugin on the result.

## 3. Find the moments
- If the person names the moment ("on the word *dinero*", "at second 5"), use it.
- Otherwise transcribe: `PY ENGINE/scripts/transcribe.py <video> <folder>/transcript.json es` (use the brand language code). Each word has `start`/`end` in seconds; to land a text on a word use `from` = `start` − 0.05 s.
- Captions don't need this step (the engine transcribes by itself), but **read the transcript to fill `corrections`**: brand names, product names, people and places that Whisper wrote wrong (`{"wasap": "WhatsApp"}`). Ask the person when you're not sure how a name is spelled.

## 4. Build the plan
Write `plan.json` next to the video (or in `content/pieces/<date-slug>/` inside a Pixel Pop project):
```json
{
  "layers": [
    {"effect": "title-behind", "from": 0.1, "to": 2.6, "text": "Glow Skin"},
    {"effect": "captions", "from": 2.6, "to": 41.3, "style": "elegant", "corrections": {"glouskin": "Glow Skin"}},
    {"effect": "poll", "from": 38.0, "to": 41.3, "question": "¿Cuál pruebas primero?", "options": ["Sérum", "Crema"]}
  ],
  "style": {"accent": "#E4572E", "sticker": "#F7C548", "titleFont": ".pixelpop/assets/fonts/Brand-Bold.otf"},
  "format": "vertical",
  "sound": true
}
```
**Before rendering, show the plan as a short table** (Second · Text · Detail) and wait for approval. If the person already made everything clear, you may render directly. Always ask the output format if it isn't clear (`vertical` 1080×1920, `portrait` 1080×1350, `square`, `horizontal`, or `original`).

## 5. Control stills
`cd ENGINE && node render.mjs <video> <plan.json> <folder>/control.png --still 3.1,9.5`
Pick moments where someone is speaking (captions only show while there is voice). Look at the stills yourself: the face must not be covered (except the "behind" styles, where the person stays in front of the text), texts must read completely, nothing may go off the edge, fonts and colors must match the brand. Adjust (`size`, `y`, `words_per_block`) and repeat.

## 6. Final render
`cd ENGINE && node render.mjs <video> <plan.json> <output>.mp4` (add `--draft` for a fast 720p preview).
- Audio is normalized to −14 LUFS; some texts have subtle sounds. To remove them: `"sound": false`.
- Save it as `<name>_type.mp4` in `content/pieces/<slug>/renders/` (or the project's results folder, or next to the original). Deliver the file and remind them in one line to review it before posting.
- For changes ("bigger", "another color", "change the font") edit the plan and render again: transcription, faces and cutouts are cached.

## Captions (one command per style)
All use `"effect": "captions"` and only change `style`:

| Command | `style` | Looks | Good for | Default font |
|---|---|---|---|---|
| `/captions-classic` | `classic` | White with outline, spoken word in the highlight color | Any niche | brand heading |
| `/captions-box` | `box` | Spoken word inside a box in the accent color | Education, business | brand heading |
| `/captions-pop` | `pop` | Each word pops in with a jump | Humor, trends | brand heading |
| `/captions-karaoke` | `karaoke` | Words get painted as they're said | Tutorials | brand heading |
| `/captions-impact` | `impact` | 1–2 giant words | Sales, motivation | anton |
| `/captions-minimal` | `minimal` | Thin, no outline, discreet | Premium brands, beauty | inter-medium |
| `/captions-typewriter` | `typewriter` | Letter by letter with a cursor, dark box | Stories, tech | vt323 |
| `/captions-neon` | `neon` | Neon glow | Night, music, gaming | righteous |
| `/captions-highlighter` | `highlighter` | Marker stroke behind the word | Classes, tips | poppins |
| `/captions-bubble` | `bubble` | Chat bubble | Customer service, closeness | inter |
| `/captions-behind` | `behind` | Giant words behind the person | Short punchy phrases | anton |
| `/captions-emoji` | `emoji` | Classic + an emoji on key words | Food, sales, social | brand heading |
| `/captions-elegant` | `elegant` | Serif, spoken word in gold italic | Fashion, jewelry, food | playfair |
| `/captions-3d` | `3d` | Heavy letters with volume | Kids, fast food | bowlby-one |
| `/captions-retro` | `retro` | Video-game pixels | Gaming, nostalgia | press-start |
| `/captions-handwritten` | `handwritten` | Handwriting with an underline | Recipes, notes, diaries | caveat |

Common options: `font`, `color` (highlight), `size`, `uppercase`, `words_per_block`, `position` (`center`, `top`; default below the face) or `y` (0–1), `corrections`, `language` (transcription language, default `es`), `phrases` (translated captions, see `/translate-captions`). In `emoji`: `emojis` (`{"word": "🔥"}`, only emojis listed in `ENGINE/public/emoji/list.json`).
Font precedence: layer `font` → `style.captionFont` → brand `titleFont` (classic, box, pop, karaoke, emoji) → the style's own font.

## On-screen texts
| `effect` | Command | What it does | Options |
|---|---|---|---|
| `title-hook` | `/title-hook` | Big title at the start, word by word | `text`, `emphasize` (words in the highlight color), `y` |
| `name-tag` | `/name-tag` | Name and role (lower third for Reels) | `name`, `role`, `handle`, `y` |
| `stat` | `/stat` | A number that counts up | `value`, `label`, `from_value`, `y` |
| `title-behind` | `/title-behind` | Giant title behind the person | `text` (`/` splits lines), `font`, `color`, `accent_line` (line index in the highlight color), `size`, `y` |
| `quote` | `/quote` | Sentence with big quote marks and author | `text`, `author`, `highlight` (words in italic + color), `color`, `font`, `size` |
| `keyword` | `/keyword` | One huge word that hits the screen | `text`, `fullscreen`, `background`, `color`, `font` |
| `section` | `/section` | Section divider "Part 2" | `label`, `title`, `mode` (`bar`/`fullscreen`), `color`, `background` |
| `countdown` | `/countdown` | 3-2-1, or a live offer clock | `mode` (`numbers`/`clock`), `start` (3), `final` ("¡YA!"), `time` ("HH:MM:SS"), `text`, `units` (labels, brand language), `dim` |
| `poll` | `/poll` | Poll card that invites comments | `question`, `options` (2–4), `percentages`, `chosen` (index) |
| `animated-text` | `/animated-text` | Free text with an entrance animation | `text`, `animation` (`typewriter`, `slide`, `bounce`, `wave`, `blur`, `mask`, `outline`, `glitch`, `kinetic`), `font`, `color`, `accent`, `size`, `position` |

All accept `position` (`top`, `center`, `bottom`) or `y` (0–1), and most accept `font`. For long videos, `pixel-pop-video` also has `lower-third`, `chapter-card`, `social-banner` and `end-screen`; prefer those for horizontal YouTube videos and these for vertical Reels/TikTok/Shorts.

## Fonts
- Library: 44 free fonts (SIL OFL 1.1 / Apache 2.0, commercial use OK) in `ENGINE/public/fonts`. Ask for them by id (`"anton"`), name (`"Bebas Neue"`) or a brand file path. `/fonts` renders the sheet (with the brand fonts on top).
- `node ENGINE/fonts.mjs --list` prints the catalog as JSON.

## SRT and translation
- `cd ENGINE && node srt.mjs <video> <out.srt> --language es --phrases <phrases.json> --corrections '{…}'` writes an `.srt` (for YouTube, LinkedIn, ads) and the phrases with timings.
- To translate: translate each `text` in `phrases.json` keeping `start`/`end` (keep brand names and the brand voice; no extra words), save it as `phrases_<lang>.json`, then `node srt.mjs --from-phrases phrases_<lang>.json <out_<lang>.srt>` and/or put the array in the captions layer's `phrases`.

## Combination rules
- Captions and big texts must not overlap: when there is a `title-hook`, `title-behind`, `quote`, `keyword` or `poll`, split the captions into two layers (before and after that span).
- One caption style per video (unless the person asks to mix).
- Texts never cover the face (except the "behind" styles).
- `captions-behind` and `title-behind` cut out the person: don't put them on the same span as camera effects (zooms, reframe, dolly-zoom) and keep them short (they take longer to render).
- Hooks, quotes and poll questions follow `/hook` and `/copy` rules (plugin `pixel-pop-studio`, `knowledge/hooks.md` and `copywriting.md`) when available: a text hook complements the spoken hook, it doesn't repeat it.
- **Never invent data:** numbers, names, roles, testimonials, percentages and offer times only if the person says or writes them. Quotes need a real author or none.

## Render times
On a normal computer, captions and texts take about the video's length. The "behind" styles take longer because they cut out the person frame by frame.

## Credits
Typography effects, caption styles and the font catalog are ported from **tipografia-converzzo** (MIT, © 2026 Converzzo). Fonts: Google Fonts (OFL / Apache). Emoji: Twemoji (CC-BY 4.0). See the repository's NOTICE.md.
