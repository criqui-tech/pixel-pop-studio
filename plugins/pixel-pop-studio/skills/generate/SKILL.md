---
name: generate
description: 'Generate raw AI images or video clips directly with the configured provider (APIMart) — text-to-image, image-to-image, text-to-video, image-to-video — always showing model, count and estimated cost and waiting for explicit approval before spending credits. Use when the user asks to generate an image/video/clip/B-roll with AI, "genera una imagen", "hazme un video con IA", or to check models, prices, the API key or a pending task.'
---

# /generate — direct AI image/video generation

Raw generation only: no text or logos are added (for finished social pieces use `/post`, `/carousel`, `/banner`, `/flyer`, `/thumbnail`, `/story-frame`; for edited videos use `pixel-pop-video`).

## Non-negotiable rules
1. **Brand first.** Read `.pixelpop/brand.md`, `voice.md`, `design-system.md`. If `voice.md` or `design-system.md` is missing, stop and offer `/brand` (the palette and look come from the design system; nothing is invented).
2. **Ask format and size FIRST**, always: image or video; aspect ratio / platform (show the presets from `compose/presets.json` or the model's allowed values from `pixelpop models`); for images the resolution (1k/2k/4k) and how many variations; for video the duration and resolution the model allows. Wait for the answer.
3. **Copyright gate before generating:** no third-party characters, logos, brands or products; no "in the style of <living artist>"; no real-person likeness (including the user's own face unless they provide the photo and confirm consent); no copyrighted text. Follow `knowledge/copyright.md`. Rewrite the prompt and say what you changed.
4. If any text must appear (rare for raw generation), write it with the brand voice — but prefer composing text later with the image skills, because models render text badly.
5. **Plan + cost before spending:** dry run → show model, count, params and estimated cost (say "unverified estimate" when the CLI does) → generate with `--yes` only after the user's explicit yes to that exact plan.

## Tool

```bash
PIXELPOP="$HOME/.pixelpop/engine/providers/pixelpop"
PLUGIN="${CLAUDE_PLUGIN_ROOT:-<this skill's folder>/../..}"   # Codex and others: the plugin folder, two above this skill
[ -x "$PIXELPOP" ] || PIXELPOP="$PLUGIN/engine/providers/pixelpop"
[ -x "$PIXELPOP" ] || PIXELPOP="$PLUGIN/../../engine/providers/pixelpop"

"$PIXELPOP" models [--kind image|video]          # models + estimated prices
"$PIXELPOP" key status                            # is APIMART_API_KEY configured? (never prints the key)
"$PIXELPOP" gen image --prompt-file P.txt --size 4:5 [--resolution 2k] --n 2 [--ref photo.png] --out content/pieces/<piece>/assets --dry-run
"$PIXELPOP" gen video --prompt-file P.txt --size 9:16 [--duration 8] [--ref https://…/frame.png] --out content/pieces/<piece>/assets --dry-run
# after approval: same command with --yes instead of --dry-run
"$PIXELPOP" task <task_id> --out <dir>            # recover/download a task (URLs expire ~24 h)
```

- `--size` accepts a ratio (`4:5`, `9:16`, `16:9`) or pixels (`1080x1350`, mapped to the nearest supported ratio when the model needs it).
- Image references (`--ref`) may be local files or URLs; **video references must be public URLs** (ask the user to host the frame, or generate text-to-video).
- Exit code 3 = plan printed, not sent (missing `--yes`). Exit 1 "No API key" → ask the user to run `pixelpop key set` themselves (stored in `~/.pixelpop/credentials.env`, chmod 600) or export `APIMART_API_KEY`. Never put the key in the project or echo it.
- Every run appends prompt, model, params, seed, task ids, estimated and provider-reported cost and file paths to `<piece>/prompts.json`.

## Flow
1. Rules 1–2. Create or reuse `content/pieces/<YYYY-MM-DD-slug>/`.
2. Write the prompt in English to `<piece>/prompts/<name>.txt`: subject, action, setting, composition/camera (for video: camera movement and what happens second by second within the duration), lighting, mood, brand palette in color words; for images end with "no text, no letters, no logos, no watermarks".
3. Copyright gate → dry run → show the plan + cost → wait for yes.
4. Generate, then look at every result (Read images; for videos extract a frame with `ffmpeg -ss 1 -i clip.mp4 -frames:v 1 frame.png` if ffmpeg exists) and report problems honestly (artifacts, text, wrong framing). Re-generating costs again: new plan, new yes.
5. Report files, actual cost from `prompts.json`, and the next step (compose with an image skill, or use the clip in `pixel-pop-video`).
