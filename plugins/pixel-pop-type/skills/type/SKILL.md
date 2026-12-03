---
name: type
description: "General typography command: plans and applies animated captions plus on-screen texts (title hook, title behind, quote, keyword, section, countdown, poll, animated text) to a video in one render, in the brand's fonts and colors. Use it with /type, or when someone asks for captions and texts on a video without naming a specific command."
---

# /type

General command of the typography plugin: captions and on-screen texts in the same video, in one render.

## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; shared with `pixel-pop-video`; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Lines starting with `WARN_` are informational.
2. Read `~/.pixelpop/engine/TYPE.md` and follow its flow: brand, video, moments, plan, control stills, render. Fonts and colors come from the project's `.pixelpop/design-system.md` (TYPE.md "Brand first").

## How to build the plan
- If the person names what they want ("neon captions and a title behind at the start"), build those layers.
- If they only say "add captions" or "add texts", choose the caption style by niche and brand (see `/captions`) and, if the opening needs it, a `title-hook` or a `title-behind`. Add at most 2–3 extra texts (a `keyword`, a `section`, a closing `poll`) where the transcript earns them.
- If there's a script from `/script` (`content/pieces/<slug>/script.md`), use its text hook, on-screen texts and CTA as the source.
- Always show the plan table (Second · Text · Detail) before rendering.

## The list
If they ask for it, show the commands in plain words by group: captions (`/captions` + 16 styles `/captions-<style>`), on-screen texts (`/title-hook`, `/name-tag`, `/stat`, `/title-behind`, `/quote`, `/keyword`, `/section`, `/countdown`, `/poll`), `/animated-text`, and tools (`/fonts`, `/srt`, `/translate-captions`).

## Update
New styles arrive when the plugin is updated (Customize → Plugins in the Claude app, or `/plugin marketplace update` in Claude Code).
