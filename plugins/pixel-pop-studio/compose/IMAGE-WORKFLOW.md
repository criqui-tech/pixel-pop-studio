# Image piece workflow (shared by /post /carousel /banner /flyer /thumbnail /story-frame /generate)

Every image skill follows these steps in order. Do not skip or reorder them. Talk to the user in the brand language (`brand.md`, default Spanish); these instructions are in English for you.

## 0. Locate tools and check the brand

```bash
PLUGIN="${CLAUDE_PLUGIN_ROOT:-<folder of this file>/..}"   # Claude Code sets it; elsewhere (Codex) use the plugin folder
COMPOSE="$PLUGIN/compose"
PIXELPOP="$HOME/.pixelpop/engine/providers/pixelpop"
[ -x "$PIXELPOP" ] || PIXELPOP="$PLUGIN/engine/providers/pixelpop"
[ -x "$PIXELPOP" ] || PIXELPOP="$PLUGIN/../../engine/providers/pixelpop"   # running from the repo
[ -d "$COMPOSE/node_modules/playwright-core" ] || npm install --prefix "$COMPOSE" --no-audit --no-fund
```

If the plugin ships `setup.sh`, run it first (it prints `LISTO`/`READY` when everything is installed).

Read `.pixelpop/brand.md`, `.pixelpop/voice.md`, `.pixelpop/design-system.md`, `.pixelpop/config.json` and list `.pixelpop/assets/`.
- **If `voice.md` or `design-system.md` is missing: stop.** Tell the user the piece needs them and offer to run `/brand`. Do not improvise colors, fonts, tone or a logo.
- Never invent prices, figures, dates, addresses, phone numbers, testimonials, results or claims. Use only facts from `brand.md`, `config.json`, the content plan, or the user's own words in this conversation; ask for anything missing.

## 1. ALWAYS ask format and size first

Before writing copy or prompts, ask the user (one short question, with options) which platform/format and size they want — even if you could guess. Show the presets that fit this skill from `compose/presets.json` (`node "$COMPOSE/render.mjs" --presets`), pre-selecting the default from `config.json` if there is one, plus "custom size (W×H)". For carousels also ask the number of slides (default 5, max 10 for Instagram, 20 for LinkedIn documents). Wait for the answer.

## 2. Brief and copy (brand voice)

- Take the goal, audience and message from the content plan / brief if the piece exists in `content/pieces/<date-slug>/brief.md`; otherwise ask in one message.
- Write on-image copy with `voice.md` (words to use/avoid, tone, examples) and the rules in `$PLUGIN/knowledge/copywriting.md`, `hooks.md`, `ctas.md` when present:
  headline ≤ 7 words, one idea per image, one CTA per piece (CTA chosen by goal: save / share / comment / follow / visit), no clichés, no "sígueme para más", no fake urgency.
- Mark at most one accent word with `*asterisks*` (rendered in the accent color).
- Offer 2–3 headline options and recommend one.

## 3. Copyright gate (before ANY generation)

Apply `$PLUGIN/knowledge/copyright.md` if present. At minimum, rewrite or refuse any prompt or copy that contains:
- third-party characters, mascots, logos, brands, products or trade dress (Disney, Marvel, Nike swoosh, Coca-Cola bottle, game characters, celebrity merch…);
- "in the style of <living artist / illustrator / photographer / studio>" — describe the visual qualities instead (palette, medium, lighting, composition);
- the likeness of a real person (celebrities, politicians, influencers, private people) — use generic, non-identifiable people; real people only from photos the user owns with consent;
- copyrighted text (lyrics, book passages), watermarks, signatures, other creators' content;
- fonts or photos without a license — fonts come only from `.pixelpop/assets/fonts`.
State in the plan that the copyright check passed and what you changed.

## 4. Visual layer prompt (text-free)

The AI image is only the background/visual. The prompt must:
- describe subject, setting, composition, camera/lens or medium, lighting, mood and the brand palette (hex → color words) from `design-system.md`;
- leave clean negative space where the text block goes (e.g. "empty lower third for text", "subject on the right half");
- end with: "no text, no letters, no logos, no watermarks";
- use the preset's `ai_ratio` (from `presets.json`) as `--size`; compose crops to the exact pixels.
Write it to `content/pieces/<piece>/prompts/<name>.txt` (English prompts work best for most models; on-image copy stays in the brand language).
Skip generation when the user provides their own photo (`.pixelpop/assets/` or a path) or the design is typographic only (theme `brand`/`light`).

## 5. Plan + cost → explicit approval

Run the dry run (no key needed, nothing is spent):

```bash
"$PIXELPOP" gen image --prompt-file content/pieces/<piece>/prompts/<name>.txt \
  --size <ai_ratio> --n <count> --out content/pieces/<piece>/assets --dry-run
```

Show the user one compact plan: format + size, template/layout, the copy per slide, the visual prompt(s), model, number of images, **estimated cost** (say "unverified estimate" when the CLI says so), and that the copyright check passed. Ask for approval. Generate only after a clear "yes" for this specific plan; a new plan needs a new yes.

## 6. Generate (only after approval)

Same command with `--yes` instead of `--dry-run`. It submits, polls, downloads (result URLs expire in ~24 h) and appends prompt, model, params, seed and cost to `content/pieces/<piece>/prompts.json`.
- Exit 1 with "No API key": ask the user to run `"$PIXELPOP" key set` themselves (stored in `~/.pixelpop/credentials.env`, chmod 600) or to export `APIMART_API_KEY`. Never write the key into the project, never echo it.
- If a task fails, show the error; do not retry automatically with paid calls — ask.
- Interrupted runs: `"$PIXELPOP" task <task_id> --out <dir>`.
Look at the generated image(s) (Read the file) before composing; if it contains text, logos, artifacts or the wrong framing, say so and propose a revised prompt (new cost, new approval).

## 7. Compose and render

Write `content/pieces/<piece>/compose.json` (spec in `compose/README.md`) and run:

```bash
node "$COMPOSE/render.mjs" --spec content/pieces/<piece>/compose.json
```

PNGs go to `content/pieces/<piece>/renders/`. Exit code 2 = warnings in `<name>.compose-report.json` (text shrunk/overflowing → shorten copy; missing font file → tell the user exact typography needs the font in `.pixelpop/assets/fonts`). Read every PNG and check: legibility/contrast, text inside the safe zone, logo visible, nothing covering the subject's face, carousel continuity. Fix and re-render (free) until clean.

## 8. Deliver

Save `copy.md` (on-image copy + post caption written with the brand voice + hashtags if the brand uses them). Show the renders, list file paths, cost actually spent (from `prompts.json`), and suggest `/review` before publishing.
