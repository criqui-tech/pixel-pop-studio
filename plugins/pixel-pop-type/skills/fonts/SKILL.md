---
name: fonts
description: "Shows the library of 44 free fonts (impact, modern, elegant, handwritten, fun, retro) next to the brand's own fonts, and helps pick one or use a brand font file. Use it with /fonts or when someone asks to see the fonts, change the typography or use another font."
---

# /fonts

Shows the font sheet and helps choose.

## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; shared with `pixel-pop-video`; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Lines starting with `WARN_` are informational.
2. Read `~/.pixelpop/engine/TYPE.md` and follow its flow: brand, video, moments, plan, control stills, render. Fonts and colors come from the project's `.pixelpop/design-system.md` (TYPE.md "Brand first").

## What to do
1. Look for the brand fonts: files in `.pixelpop/assets/fonts/` and the fonts named in `.pixelpop/design-system.md`.
2. Render the sheet with the brand fonts on top (and the brand or piece name as sample text if they want):
   `cd ~/.pixelpop/engine && node fonts.mjs <folder>/fonts.png --brand ".pixelpop/assets/fonts/Brand-Bold.otf,.pixelpop/assets/fonts/Brand-Regular.otf" --sample "Tu marca"`
   (paths relative to the project; without brand fonts just omit `--brand`). Send the image as a file.
3. Help them choose by use: Impact (headlines, hooks), Modern (comfortable captions), Elegant (beauty, fashion, food), Handwritten (closeness, recipes), Fun (kids, food), Retro & tech (gaming, tech). The brand's fonts always come first; library fonts are for accents that the design system allows.
4. If they pick one, put it where it belongs: the plan's `style` (`titleFont`, `font`, `captionFont`) or a layer's `font`. If it should become part of the brand, offer to add it to `.pixelpop/design-system.md` (with `/brand`).
5. A font that isn't in the library and has no file: ask before downloading anything, and only from the official source with a license that allows commercial use (OFL/Apache or the brand's license). Never use fonts copied from other brands.

`node ~/.pixelpop/engine/fonts.mjs --list` prints the catalog (id, name, group, use) as JSON. All library fonts are SIL OFL 1.1 or Apache 2.0 (commercial use OK).
