# compose/ — deterministic image composer

AI models are bad at exact text, fonts and logos. So Pixel Pop splits every image piece in two:

1. **Visual layer** (optional) — background photo/illustration generated with `pixelpop gen image` (APIMart) or supplied by the user. No text in it.
2. **Composition** — this folder. HTML/CSS templates fill in headline, body, CTA, logo, handle and brand colors/fonts from the project's `.pixelpop/design-system.md`, then headless Chrome renders a PNG at the exact pixel size.

Same spec + same design system → same PNG, every time.

## Run

```bash
npm install --prefix <compose-dir> --no-audit --no-fund     # once (playwright-core only, no bundled browser)
node <compose-dir>/render.mjs --spec content/pieces/<piece>/compose.json
node <compose-dir>/render.mjs --presets                     # list sizes
node <compose-dir>/test/run.mjs                             # smoke test (renders the demo brand)
```

Options: `--project DIR` (default: nearest parent with `.pixelpop/`), `--out DIR` (default `<piece>/renders`), `--preset NAME` or `--size WxH` (override the spec), `--name NAME` (file prefix).
Exit codes: `0` ok · `1` error · `2` rendered with warnings (see `<name>.compose-report.json`: text overflow/shrink, missing image, missing logo/font files).

Chrome: `$PIXELPOP_CHROME` → Playwright cache (`ms-playwright/chromium*`) → system Chrome/Chromium/Edge/Brave → one-time `npx playwright install chromium-headless-shell`.

## Spec (`compose.json`, lives in the piece folder; paths are relative to it)

```jsonc
{
  "template": "post | carousel | banner | flyer | thumbnail | story",
  "preset": "ig-portrait",            // or "size": "1080x1350" (see presets.json)
  "name": "post",                     // output file prefix
  "handle": "@brand",                 // only if it is in brand.md/config.json
  "theme": "image | brand | light | surface",   // default: image if a background image exists, else brand
  "layout": "bottom | top | center | left",      // where the text block sits
  "background": { "image": "assets/bg.png", "overlay": 0.55, "position": "center" },
  "logo": true,

  // single-slide templates put content at top level; carousels use "slides"
  "kicker": "Nuevo",
  "headline": "Titular con *palabra* destacada",   // *word* = accent color
  "body": "Una o dos frases.",
  "bullets": ["…"],
  "cta": "Guárdalo",
  "image": "assets/photo.png",       // flyer hero / carousel inline image
  "details": [{ "label": "Fecha", "value": "Sáb 14" }],   // flyer only; facts from the user only

  "slides": [ { "role": "cover|content|cta", "headline": "…", "body": "…", "theme": "brand" } ],
  "continuity": true,                // carousel: wave ribbon that crosses slide edges
  "counter": true, "swipe_hint": true, "numbered": true
}
```

Carousel continuity: one background image (`background.image`) is spread across all slides (each slide shows its window), a ribbon line runs across slide edges, and slides share the counter, handle and swipe arrow. Per-slide `theme` lets the cover and CTA slides use the brand color while content slides use the light theme.

## Design system tokens (`.pixelpop/design-system.md`)

Preferred: one fenced `json` block in the file (prose around it is fine):

```json
{
  "colors": { "primary": "#1F3A2E", "secondary": "#C8553D", "accent": "#F2C14E",
              "background": "#FAF6EF", "surface": "#EFE6D8", "text": "#1B1B1B", "muted": "#6B6B6B" },
  "fonts": { "heading": { "family": "Fraunces", "file": "assets/fonts/Fraunces-Bold.ttf", "weight": 700 },
             "body":    { "family": "Inter",    "file": "assets/fonts/Inter-Regular.ttf", "weight": 400 } },
  "logo": { "primary": "assets/logo.svg", "inverse": "assets/logo-white.svg" },
  "radius": 28,
  "spacing": 72
}
```

Fallback: plain markdown is parsed tolerantly (`Primary: #hex`, `| Primario | #hex |`, `Heading font: Inter Bold (assets/fonts/Inter-Bold.ttf)`, `Logo: assets/logo.svg`, `Logo blanco: …`). Spanish or English labels both work.
Required: a primary color and a heading font. Otherwise the renderer stops and tells the user to run `/brand` — it never invents brand tokens.
Paths resolve against `.pixelpop/`, then `.pixelpop/assets/`, then the project root.
