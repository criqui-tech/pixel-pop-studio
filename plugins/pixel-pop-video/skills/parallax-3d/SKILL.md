---
name: parallax-3d
description: "Turns a moment of the video (or a photo) into a 3D scene: separates the background from what is close by depth and moves the camera to add volume, like a photo coming to life. Use it with /parallax-3d and the video, or when someone asks for a 3D effect, parallax, 3D photo or 2.5D. Content is Spanish by default."
---

# /parallax-3d

Takes a frame of the video (or a photo) and splits it into depth layers with AI. When the camera moves, what is close moves more than the background and the image gains volume. It lasts as long as the layer and then returns to the video.

## First
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Warnings starting with `WARN_` are informational (the engine falls back automatically).
2. Read `~/.pixelpop/engine/EDITOR.md` and follow its flow: video, moments, plan, control stills, render. Read the brand style from `.pixelpop/design-system.md` in the project (see EDITOR.md "Style").

## When to use it
- On a still, nice moment: a product shot, a landscape, a photo of the shop or the team, the ending. 2 to 4 s.
- Works best with something clearly in front and a background behind. On flat shots (a wall, a document) it is not noticeable.

## Layer
```json
{"effect": "parallax-3d", "from": 6.0, "to": 9.0, "at": 6.0}
```
Options: `at` (second of the frame used; `from` by default) or `image_file` (a photo), `push` (1 = push-in; 0 = no push-in), `lateral` (1 = pan; 0 = no pan), `vertical` (0), `direction` (`left`/`right`), `depth_layers` (3; 2 to 5). The video's audio keeps playing.

Can be combined with any other effect in the same plan (see EDITOR.md).
