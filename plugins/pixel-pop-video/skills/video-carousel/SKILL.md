---
name: video-carousel
description: "Turns the images of an Instagram carousel into video: they swipe by like in the app, with page dots and a slow zoom. Use it with /video-carousel and the video, or when someone asks to turn a carousel into video, show a post's slides or reuse a carousel in a reel. Content is Spanish by default."
---

# /video-carousel

The images of a carousel go by like on Instagram: swipe, a 1/4 counter, page dots and a slow zoom on each one. Fullscreen (with a blurred background) or as a card over the video.

## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Warnings starting with `WARN_` are informational (the engine falls back automatically).
2. Read `~/.pixelpop/engine/EDITOR.md` and follow its flow: video, moments, plan, control stills, render. Read the brand style from `.pixelpop/design-system.md` in the project (see EDITOR.md "Style").

## When to use it
- Ask for the carousel images in order (the person exports them; they are not downloaded from Instagram).
- Works over the video of the person talking: their voice keeps playing while the slides go by.
- Plan 1.5 to 3 s per image.

## Layer
```json
{"effect": "video-carousel", "from": 5.0, "to": 12.0, "image_files": ["slide1.jpg", "slide2.jpg", "slide3.jpg"]}
```
Options: `image_files` (list in order; paths relative to the plan or absolute), `mode` (`screen` or `card`), `finger` (true = shows the swipe gesture; set false to hide it).

Can be combined with any other effect in the same plan (see EDITOR.md).
