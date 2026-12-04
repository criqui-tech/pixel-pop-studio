# Pixel Pop video editor — guide for Claude

Every `pixel-pop-video` command follows this flow. The person is usually not technical: talk to them in plain, short sentences, in the brand's language (Spanish by default — `.pixelpop/brand.md` may say otherwise). Do all the work yourself and never ask them to run commands.

## 0. Paths
- `ENGINE` = `~/.pixelpop/engine` (prepared by the plugin's `setup.sh`).
- `PY` = `ENGINE/.venv/bin/python` (Windows: `ENGINE/.venv/Scripts/python.exe`).
- Warnings printed when the Python scripts exit (`Exception ignored…`, `distutils…`) are harmless.
- `setup.sh` may print `WARN_*` lines before `READY`. They are informational: the engine falls back on its own (see "Fallbacks").

## 1. The video
- Use the video the person attached or named. If the project has a raw-footage folder (`.pixelpop/config.json` → raw folder, or a folder like "Material crudo"), look there. If there is no video, ask for it.
- Never modify the original: everything comes out as a new file.
- Vertical or horizontal both work. The output keeps the original's aspect ratio (see "Output format").

## 2. Find the moments
- If the person names the moment ("on the word *dinero*", "at second 5"), use it.
- Otherwise transcribe: `PY ENGINE/scripts/transcribe.py <video> <folder>/transcript.json es` (prints the text with timings; use the brand language code). Pick the moment as each effect's command describes.
- Each word has `start` and `end` in seconds. To land an effect exactly on a word, use `from` = that word's `start` minus 0.05 s.

## 3. Build the plan (one or many effects)
Write `plan.json` next to the video (or in the piece folder `content/pieces/<date-slug>/` when working inside a Pixel Pop project). Each effect is a **layer** with `effect`, `from` and `to` in seconds, plus its options:
```json
{
  "layers": [
    {"effect": "zoom-in", "from": 2.76, "to": 4.2},
    {"effect": "price-pop", "from": 8.1, "to": 11.6, "product": "Sérum vitamina C", "before": "$89.900", "now": "$59.900"}
  ],
  "style": {},
  "sound": true
}
```
**Before rendering, show the plan as a short table** (Second · Effect · Detail) and wait for approval. If the person already made everything clear in their message, you may render directly.

## 4. Control stills
`cd ENGINE && node render.mjs <video> <plan.json> <folder>/control.png --still 3.1,9.5`
Use the midpoint of each effect. Stills are fast: they only compute the cutout for those frames and cache it for the final render. Look at the stills yourself: the face must not be covered or cut, texts must be fully readable, nothing may go off the edge, and colors/fonts must match the brand. Adjust the plan and repeat if needed.

## 5. Final render
`cd ENGINE && node render.mjs <video> <plan.json> <output>.mp4`
- Comes out in the original's format (see below) with the original audio at −14 LUFS and subtle sounds on each effect. To remove them: `"sound": false`.
- Save it as `<name>_edit.mp4` in the piece's `renders/` folder (or a "Resultados" folder if it exists, or next to the original). Deliver the file and remind them in one line to review it before publishing.
- For changes afterwards ("more zoom", "change the price"), edit the plan and render again: transcript, faces and cutouts are cached and not recomputed.
- If the person wants to see the motion before the final, make a draft: add `--draft` (720p, much faster). The final is always full quality.

## Output format
- By default the video keeps **the original's aspect ratio**: horizontal stays horizontal (1920×1080), vertical stays vertical (1080×1920).
- To force it, set `"format"` in the plan: `"vertical"` (1080×1920, Reels/TikTok/Shorts), `"horizontal"` (1920×1080, YouTube), `"square"` (1080×1080) or `"portrait"` (1080×1350, the 4:5 feed format). Use `.pixelpop/config.json` default formats when present.
- If the video is horizontal and the person mentions Reels, TikTok or Shorts, ask in one line whether they want it vertical. `/reframe` always outputs vertical.
- In horizontal, cards (prompt, chat, notifications, charts, widgets) go on the free side of the face.

## Style (brand design system)
Graphic effects (like `price-pop`) read `style` from the plan. **Fill it from the project's `.pixelpop/design-system.md`** — never invent colors or fonts.
- If `.pixelpop/design-system.md` is missing, stop and offer `/brand` (from the `pixel-pop-studio` plugin) to create it. Only purely technical edits (cut-silences, clean-voice, stabilize, zooms, color correction) may run without it.
- Map the design system to `style`:

| `style` field | From the design system |
|---|---|
| `bg` | card / surface background color (hex) |
| `text` | main text color |
| `muted` | secondary text color |
| `accent` | primary brand / accent color (prices, highlights, buttons) |
| `sticker` / `stickerText` | secondary accent (badges, discount stamps) and the text on it |
| `font` | body font file |
| `titleFont` | heading font file |

- Fonts: put the path of the brand's `.ttf`/`.otf` (e.g. `.pixelpop/assets/fonts/Brand-Bold.otf`) in `font` and `titleFont`; `render.mjs` copies it into the engine. Library fonts (44 free fonts, see `/fonts` in pixel-pop-type) can be named by id (`"anton"`). If the brand only names a font that is neither a file nor in the library, ask before downloading it. Default: Montserrat.
- Logos for `logo-sting` come from `.pixelpop/assets/` (`logo_file`).
- Respect the design system's do/don't rules (e.g. no all-caps, rounded vs. sharp corners) when choosing options.

## Effects
**Base edit** (usually over the whole video): `cut-silences`, `clean-voice`, `music`.

| `effect` | What it does | Options |
|---|---|---|
| `cut-silences` | Removes long pauses with an alternate zoom on each cut | `threshold` (0.45 s), `margin`, `alternate_zoom`, `zoom` |
| `clean-voice` | Reduces noise, removes room echo and adds presence; −14 LUFS | `intensity` (light/medium/strong) |
| `music` | Background music that ducks under the voice | `music_file`, `volume` (0.22), `duck_under_voice` |
| `zoom-in` | Punchy but smooth zoom toward the face on a key word | `zoom` (1.25; 1.1–1.5), `attack` (0.45 s), `return`: `"cut"` (default) or `"smooth"` |
| `zoom-soft` | Slow, cinematic push-in during a sentence | `zoom` (1.18), `return`: `"cut"` or `"smooth"` |
| `zoom-out` | Starts close and opens the shot to reveal | `zoom` (1.45) |
| `shake` | Camera shake on a hit (0.4–0.8 s). Only if asked | `intensity` (1; 0.5–2) |
| `dolly-zoom` | Vertigo effect: the person stays, the background stretches (1.5–3 s) | `zoom` (1.35), `direction`: `"open"` (default) or `"close"` |
| `reframe` | Horizontal → vertical following the face | `position` (0.5 = face centered), `smoothing` (0.6 s) |
| `whip-pan` | Whip-pan transition with motion blur (0.35–0.5 s) | `direction` (`left`/`right`) |
| `zoom-transition` | Zoom through in and out on a change (0.5–0.8 s) | `zoom` (2.2) |
| `color-auto` | Corrects exposure and white balance | `intensity` (1), `transition` |
| `replace-bg` | Cuts out the person and places another background | `background_file` or `color`, `blur`, `transition`, `subject` |
| `look` | Color look: warm, cool, cinema, black & white, vintage or vivid | `style` (`warm`/`cool`/`cinema`/`bw`/`vintage`/`vivid`), `intensity` (1), `transition` (0.3 s; 0 = none) |
| `color-pop` | The person (or object) in color, the rest black & white | `transition` (0.35 s), `subject` (`"object"` for a dish or product, with `point` or `box`, see below) |
| `blur-bg` | Blurred background, sharp person (or object) | `blur` (12 px), `transition` (0.4 s), `subject` |
| `grain` | Film grain | `intensity` (1; 0.5–2) |
| `flash` | Flash on a cut or idea change (0.3–0.5 s) | `color` (white), `intensity` (1) |
| `glitch` | Digital glitch bursts (0.3–0.8 s) | `intensity` (1; 0.5–2) |
| `slow-mo` | Smooth slow motion over a range | `speed` (0.5), `audio` (`slow`/`silent`), `smooth` (true), `label` |
| `speed-up` | Speeds up a range (x2, x4…) | `speed` (2), `audio` (`fast`/`silent`), `label` |
| `freeze` | Freezes the frame with text and arrow; the video continues where it paused | `text`, `color`; `to` − `from` = pause length |
| `rewind` | Rewinds with a VHS look and replays the range | `speed` (3), `repeat` (true), `text` |
| `speed-ramp` | Speed eases into slow motion (or faster) and back | `speed` (0.3), `ramp` (0.5 s), `audio`, `smooth` |
| `stabilize` | Removes handheld shake (runs before everything) | `strength` (light/medium/strong) |
| `beat-zoom` | Zoom pulse on every music beat | `zoom` (0.07), `every` (1), `decay` (0.2 s), `variable_strength` |
| `film-look` | Full film look: color, halation, gate weave, grain, vignette, bars | `intensity`, `bars`, `transition` |
| `color-match` | Copies the color of a reference image (whole video) | `reference_file`, `intensity` (0.75) |
| `sfx` | Synced sound effects and overall effect-sound level | `sounds` (`type` + `at`), `level` (subtle/medium/strong), `on_cuts` |
| `price-pop` | Price tag with discount | `product`, `before`, `now`, `discount`, `note`, `side` (`left`/`right`), `y` (0–1) |
| `callouts` | Labels pointing at parts or ingredients | `title`, `points` (text, x, y, at, side, above), `track`, `reference`, `object` (`{"box": [...]}` of the dish/product for steadier tracking) |
| `sizes-colors` | Sizes (sold-out crossed out) and available colors | `title`, `sizes`, `sold_out`, `colors`, `y` |
| `steps` | Numbered list that advances with the audio | `title`, `steps` (text + `at`), `y` |
| `compare` | Two columns with VS, checks and crosses | `left`/`right` (title + points), `winner`, `y` |
| `product-card` | Product or outfit card with a line to the product | `title`, `details`, `price`, `point` (x, y) |
| `cta-button` | Call-to-action button: WhatsApp, link or phone | `kind` (`whatsapp`/`link`/`phone`), `text`, `number`, `url`, `subtext`, `color`, `y` |
| `location` | Mini map with pin, name, address and hours | `name`, `address`, `hours`, `y` |
| `before-after` | Split screen with a sliding bar | `before_at`/`after_at` or `before_file`/`after_file`, `split`, `static`, `labels` |
| `data-chart` | Animated chart: bars, line or donut | `type` (`bars`/`line`/`donut`), `title`, `data`, `prefix`, `suffix`, `decimals`, `highlight`, `source`, `y` |
| `logo-sting` | Animated logo, full screen or in the corner | `logo_file`, `text`, `background`, `style` (`pop`/`reveal`), `position` (`fullscreen`/`corner`) |
| `tier-list` | S/A/B/C board where each item drops when named | `title`, `items` (text, tier, at), `tiers`, `background` (`opaque`) |
| `ui-mockup` | Generic chat, notifications or AI prompt | `type` (`chat`/`notification`/`prompt`), `messages`, `notifications`, `prompt`, `name` |
| `glass-widgets` | Glass cards with data around the person | `widgets` (title + value/progress/data) |
| `collage-halftone` | Person as printed halftone paper on kraft, stop motion | `title`, `paper`, `ink`, `accent` |
| `video-carousel` | Carousel slides swiping like Instagram | `image_files`, `mode` (`screen`/`card`), `finger` |
| `pixelate` | Pixelates or blurs something and tracks it (document, plate, screen, face) | `point`/`box`, `reference`, `style` (`pixels`/`blur`), `size` (24), `shape` (`mask`/`box`), `objects` |
| `magnify` | Circle that magnifies a detail and follows it | `point`/`box`, `reference`, `zoom` (2.4), `size` (0.2), `side`, `above`, `text` |
| `spotlight` | Darkens everything except the object or person | `subject`, `point`/`box`, `reference`, `darkness` (0.65), `blur` |
| `track-label` | Label with a line stuck to a moving object | `text`, `subtext`, `point`/`box`, `reference`, `above` |
| `reframe-object` | Horizontal → vertical following an object | `point`/`box`, `reference`, `position`, `smoothing` |
| `neon-outline` | Neon light line around the silhouette | `color`, `thickness`, `pulse`, `subject`, `point`/`box` |
| `sticker` | The person or object pops out as a sticker with a white border | `subject`, `point`/`box`, `scale` (1.08), `rotation`, `border`, `color` |
| `echo` | Trail of fading copies behind the motion | `copies` (4), `spacing` (3), `color`, `subject`, `point`/`box` |
| `remove-bg` | Delivers the video without background, with transparency (.mov ProRes 4444 or .webm) | `subject` (`person`/`object`/`green`), `background` (flat color instead of transparency) |
| `green-screen` | Keys out a green or blue screen and places another background | `background_file` or `color` (none: transparent), `key_color`, `blur` |
| `parallax-3d` | A frame (or photo) split into depth layers with 3D motion | `at` or `image_file`, `push`, `lateral`, `vertical`, `direction`, `depth_layers` |

Captions, title hooks, name tags and animated text live in the sibling plugin **pixel-pop-type**. When both are installed they can share the same plan; otherwise apply these effects first and pass the result through that plugin.

## Objects: cutout and tracking (SAM 2.1)
To cut out or follow an **object** (a dish, a product, a document) the engine uses SAM 2.1: you tell it where the object is in one frame and it follows it through the whole range, without sticking to hands or background.
1. Pick a second where the object is fully visible and sharp: that's the `reference`.
2. Extract that frame already in the output format and look at it: `ffmpeg -v error -ss <reference> -i <video> -frames:v 1 -vf "scale=W:H:force_original_aspect_ratio=increase,crop=W:H" ref.png` (W×H is the output size the engine prints; for the original format `-vf scale=1280:-2` is enough).
3. In the layer, in 0–1 coordinates over that frame:
   - `"point": [x, y]` at the center of the object (simplest), or
   - `"box": [x0, y0, x1, y1]` around the object (better when the object has differently colored parts), and
   - optionally `"negatives": [[x, y]]` on what is NOT the object (e.g. the hand holding it) if it leaks into the control still.
   - For several objects: `"objects": [{"point": [...]}, {"box": [...]}]`.
4. Check the control stills: if the cutout spills off the object, adjust the point, use a box or add a negative.
- Example: `{ "effect": "color-pop", "from": 0, "to": 8, "subject": "object", "box": [0.48, 0.38, 0.74, 0.72], "reference": 1.0 }`
- People don't need it: the person cutout is automatic.
- Without point or box, `subject: "object"` uses the automatic cutout (takes the most salient object).
- SAM is the heaviest part of the engine: fast with a GPU; without one it computes every other frame and fills the rest with optical flow (`SAM_STEP` changes it). Use it only over the range that needs it.

## Render times
- Fastest: zooms, transitions, graphics and texts.
- Slower: effects that cut out the person (`dolly-zoom`, `color-pop`, `blur-bg`, `replace-bg`, `collage-halftone`), smooth `slow-mo`, and anything covering the whole video. Tell the person they'll wait a bit longer.
- The engine uses the GPU when available (Mac: CoreML; Windows: DirectML; NVIDIA: CUDA) and falls back to the CPU. The console prints `accelerator: ...`.
- If a machine runs out of memory, lower the render threads with `PIXELPOP_THREADS=2`. To force the CPU: `PIXELPOP_CPU=1`.

## Three paths: recorded, generated, mixed (decided by the script)
- **Recorded** (`/video-edit`): one clip → `render.mjs` with a plan; several clips or B-roll → `assemble.mjs`.
- **Generated** (`/video-generate`): AI clips from the provider (`ENGINE/providers/pixelpop gen video …`, always `--dry-run` first and an explicit OK before spending) joined with `assemble.mjs`.
- **Mixed** (`/video-assemble`): recorded + generated + images + color cards in one `timeline.json`.
If `content/pieces/<slug>/script.md` exists, its shot list (REC / GEN / MG / BROLL) is the plan.

## Multi-clip timeline (`assemble.mjs`)
`cd ENGINE && node assemble.mjs <timeline.json> <out.mp4> [--map] [--still 1.5,3] [--draft]`
```json
{
  "format": "vertical", "fps": 30, "style": {},
  "clips": [
    {"src": "raw/intro.mp4", "in": 0.5, "out": 6.2, "transition": {"type": "crossfade", "duration": 0.4}},
    {"src": "assets/gen/shot2.mp4", "mute": true, "transition": {"type": "whip-pan"}},
    {"image": "assets/product.png", "duration": 3, "motion": "push-in"},
    {"color": "#111111", "duration": 1.2}
  ],
  "broll": [{"src": "raw/broll/city.mp4", "at": 4.0, "duration": 2.5}],
  "voiceover": {"src": "vo.wav", "at": 0},
  "layers": [{"effect": "lower-third", "from": 0.5, "to": 3.5, "title": "Ana", "subtitle": "Fundadora"}]
}
```
- Clip times (`in`/`out`) are in each clip's own seconds. **Layers, B-roll, voice-over, music and SFX are in OUTPUT seconds**: run `--map` first to see where every clip lands (transitions overlap clips).
- Every clip is scaled to the format (`fit`: `cover` crops, `contain` pads). Images get a slow camera move (`motion`: `push-in`, `push-out`, `pan-left`, `pan-right`, `none`). Clips without audio get silence; `mute: true` drops a clip's audio; `volume` scales it.
- B-roll is picture only (the main audio keeps playing) and fades in/out in 0.2 s.
- `layers` accept every effect in this guide (they are rendered by `render.mjs` over the assembled video). Effects that use time remapping (`slow-mo`, `freeze`…) and `cut-silences` should be applied to the individual clip first with `render.mjs`, then the result used as a clip.
- The output is written with a `<out>.map.json` next to it (clip positions), useful for captions and chapters.

## Transitions
Each clip's `transition` goes into the next clip. ffmpeg transitions: `crossfade`, `dissolve`, `dip-black`, `dip-white`, `slide-left|right|up|down`, `push-left|right|up|down`, `wipe-left|right|up|down`, `circle-open`, `circle-close`, `zoom-in`, `pixelize`, `radial`, `blur`, `squeeze`, `diagonal`. Engine-drawn over a hard cut: `whip-pan`, `glitch`, `flash`, `zoom-transition`, `light-leak`, `film-burn` (also usable as layers inside a single video). Pick by energy (calm: crossfade/dissolve/light-leak · medium: slide/push/wipe · hype: whip-pan/glitch/flash/film-burn); max 2–3 families per video.

## Production graphics (long videos)
| `effect` | What it does | Options |
|---|---|---|
| `lower-third` | Name + role (or topic) bar sliding in, never over the face | `title`, `subtitle`, `side`, `look` (bar/pill/minimal), `y` |
| `social-banner` | Handles + no-pressure follow invite | `handles` [{platform, handle}], `text`, `position` (top/bottom) |
| `progress-bar` | Thin bar that fills, with step markers | `position`, `height`, `markers` (seconds) |
| `chapter-card` | Section separator, full screen or band | `number`, `title`, `subtitle`, `mode` (full/band) |
| `end-screen` | Single CTA + logo + handle | `cta`, `subtitle`, `handle`, `logo_file`, `background` (brand/blur) |
| `light-leak` | Warm light sweep over a cut (0.5–1 s) | `color`, `intensity` |
| `film-burn` | Film burn flash over a cut (0.4–0.8 s) | `intensity` |
Handles and contact data come from `.pixelpop/config.json`; CTAs follow the studio's CTA rules (one per piece).

## Audio library (music and SFX)
- `PY ENGINE/audio/library.py where | index [--bpm] | search music|sfx "<words>" [--min s] [--max s] [--bpm n] [--hear "<description>"] [--no-listen] | ears <earshot command…> | online music|sfx "<words>" | fetch <openverse id> music|sfx [--tag word] | get-real-sfx | license <file> | make-sfx "<description>" out.wav | import [<download folder>]`
- Search order: brand audio (`.pixelpop/assets/audio`) → `config.json audioLibraryDir` → `$PIXELPOP_AUDIO` → the personal library `~/.pixelpop/library/audio` → the library recorded by `setup.sh` (`ENGINE/.library`: the plugin's or repo's `library/audio`) → real-sfx's pack (`~/.pixelpop/real-sfx/library`: 936 CC0 interface sounds, installed by `setup.sh`). Folders are tags (`music/calm`, `sfx/whoosh`).
- Use found files directly: `{"effect": "music", "music_file": "<path>"}` and in `sfx` sounds `{"file": "<path>", "at": 3.2}` (built-in `type`s still work).
- `import` files downloads listed in the library's `catalog.json` (Pixabay starter pack: usable in videos, not redistributable, so each person downloads them) into the personal library and reports the missing ones with their source page.
- No local match (or no library at all) → `search` returns Openverse candidates (`"online": true`; CC0, public domain or CC-BY only; Freesound for SFX, Jamendo for music). `fetch` downloads the chosen one into the personal library with its license and credit, and returns its `file`. Prefer CC0; for music show the `page` links and let the person choose. `PIXELPOP_OFFLINE=1` or `--offline` skips this.
- Still nothing → `make-sfx` with earshot → built-in sounds.
- **Ears.** You cannot hear; earshot (installed by `setup.sh`, CPU only) can. `search` returns every candidate with `"heard"` (`verdict` strong / plausible / weak / no match, `z`, `sounds_like`) and orders them by it; when no local file sounds right it adds Openverse candidates, listened to as well. `--hear "<source + material + action>"` says what to listen for. Use strong, then plausible; quote the reading when you report a pick, and never describe audio without one. `ears describe|match|ab|find|measure FILE` checks any file; after a render with sound, `ears timeline RENDER.mp4` lists each sound event with its time and its offset to the picture cuts (negative = early), and `ears measure` gives LUFS and true peak. `"heard": null` or `EARS_UNAVAILABLE` on stderr means the listening models are missing (`WARN_EARS_UNAVAILABLE`): say the pick was made by name and offer `setup.sh --with-earshot`. `--no-listen` skips listening when speed matters more.
- Sound timing: hits start ~80 ms before the picture change; whooshes peak on the fastest frame; 4–8 SFX per 30 s; music ducks under the voice; final mix −14 LUFS / −1 dBTP (automatic).
- Write `credits.md` in the piece folder with `license` output for every third-party file. NC/ND/SA licenses are not allowed.

## Fallbacks (handled automatically)
- **Headless browser**: Remotion downloads its own chrome-headless-shell. If that is blocked, `setup.sh` finds an installed chrome-headless-shell, Chromium or Chrome (or `@sparticuz/chromium` on Linux) and writes it to `ENGINE/.browser`. `PIXELPOP_BROWSER=<path>` overrides it. `WARN_NO_BROWSER` means renders will fail: install Chrome or Chromium and run `setup.sh` again.
- **Transcription**: faster-whisper by default; if its models can't be downloaded, NVIDIA Parakeet v3 via sherpa-onnx (`WARN_ASR_PARAKEET`). Force it with `PIXELPOP_ASR=parakeet`.
- **SAM 2.1**: if PyTorch/Transformers couldn't install (`WARN_SAM_UNAVAILABLE`), object cutouts use U2-Net/IS-Net, tracking uses optical flow, and `parallax-3d` is unavailable — tell the person in one line if they ask for those.

## Retention rules (short vertical video)
Approximate rules from Converzzo (2026); they decide whether people keep watching.
- **Visual change every ≤3 s**: a cut, punch-in/out, B-roll, graphic, angle or text change. The alternating zoom of `cut-silences` counts. Before rendering, list the gaps in `plan.json` (+ the cuts) longer than 3 s and fill them with a punch-in (`zoom-in`), a `keyword`, B-roll or an angle change.
- **No dead start**: the first frame already moves and speaks; `cut-silences` trims the leading silence — never add an intro, logo sting or fade-in before the hook.
- **Progressive stimulus, not overload**: build up energy toward the payoff; max ~1 graphic entering per second and never more than 2 graphics on screen besides captions. "3–6 effects per 30 s" refers to graphic effects; cuts and punch-ins come on top.
- **Cuts and zooms before flashy transitions**: one transition family per video, used on purpose.
- **No outdated styles**: no WordArt-like text, default glows, emoji rain, cheesy star wipes; keep saturation natural (looks at moderate intensity; skin must look real).
- **Organic or produced, not half-way**: either raw and native (phone look, natural sound) or fully designed; a half-produced edit reads as low quality.

## Combination rules
- Typical full edit: `clean-voice` + `cut-silences` over the whole video, then the point effects (zooms, graphics) on top. All times are in the ORIGINAL video's timeline.
- Time effects (`slow-mo`, `speed-up`, `speed-ramp`, `freeze`, `rewind`): all plan times are in the ORIGINAL video's time (the transcript's); the engine remaps them. They can't overlap each other. Control stills (`--still`) are also requested in original time. To see a `freeze`, ask for the still at its `from`; for rewind or slow motion, in the middle of its range.
- Camera effects combine: their zooms multiply. Don't add `shake` unless the person asks.
- `look`, `grain` and `blur-bg` can cover the whole video and combine with everything else.
- Don't put `color-pop`, `blur-bg`, `replace-bg`, `collage-halftone` and `dolly-zoom` on the same range: they all use the person cutout.
- `pixelate`, `spotlight`, `neon-outline`, `sticker` and `echo` do combine with the rest (each makes its own cutout). `magnify` and `track-label` don't go with camera zooms on the same range (the object would move relative to the label).
- `film-look` already includes color, grain and vignette: don't stack it with `look` or `grain`.
- `color-auto` goes first in the plan and over the whole video; then, if wanted, a `look` on top.
- Don't stack two zooms of the same kind on the same range.
- `dolly-zoom` ends on a cut: place it right before a sentence change. Don't combine it with `reframe` on the same range.
- `reframe` usually covers the whole video (`from` 0, `to` = duration).
- Never invent business data (prices, WhatsApp numbers, URLs, addresses, hours, features, testimonials): only what the person says or writes, or what `.pixelpop/brand.md` / `config.json` contain.
- Graphics never cover the face. If two graphics coincide, leave at least 0.5 s between them or put them on different sides.
- Less is more: in a 30 s video, 3 to 6 well-placed graphic effects work better than 15 — while still keeping a visual change every ≤3 s with cuts and punch-ins (see "Retention rules").
