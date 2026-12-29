---
name: look
description: "Grades a video with a Pixel Pop look or local .cube LUTs. Use for /look, color grading, Sony S-Log3, DJI Osmo Pocket 3 D-Log M, technical conversion to Rec.709, warm, cool, cinematic, black and white, vintage or vivid color."
---

# /look

Gives the video a color look, like a professional filter: **warm**, **cool**, **cinema** (contrast and vignette), **bw** (black and white), **vintage** or **vivid**.

## Camera footage and .cube files

Pixel Pop Video 0.3.6 supports a local LUT workflow for whole clips. For a Log clip, a supplied LUT, or a template from the color guide, use this workflow first. It needs Node, FFmpeg and ffprobe. Run the helper yourself from the skill folder. Never change the source file.

1. Confirm the clip and recording profile. Check the user's description, project notes and camera metadata. Flat colors alone cannot identify a profile. If the profile or camera LUT is missing, ask for it before processing. Use separate conversions for clips from different cameras.
   - **Sony S-Log3** requires the matching gamut. Confirm **S-Gamut3.Cine** or **S-Gamut3** and use a technical LUT for that exact pair to Rec.709. An S-Log2 LUT or a LUT for the other gamut gives the wrong result.
   - **DJI Osmo Pocket 3** requires the specific **D-Log M to Rec.709** camera LUT when recorded in D-Log M. D-Log and D-Log M are distinct profiles.
   - For normal SDR or previously converted Rec.709 clips, skip the technical LUT. If a supplied LUT already includes a creative finish, do not apply another finish unless requested. Neither color matching from a reference photo nor an automatic exposure filter converts Log to Rec.709.
2. For Log footage, use the matching local file with `--technical`. Then choose **one** optional creative finish. Use `--creative` with a local Rec.709 LUT or `--style` with a Pixel Pop template and `--intensity` from 0 to 1 (e.g. 0.7 for 70%). A downloaded Pixel Pop LUT already includes its chosen intensity. For natural Rec.709, use only `--technical`. Skip processing if the file already has the requested finish. The templates reproduce the color of the six styles below. A LUT does not encode spatial effects such as a vignette.
3. Render a three-second sample first. Use a fresh output name, show the person the sample and wait for their choice before the full export. For example, use either of these commands, replacing the paths and style with the confirmed selections.

   ```sh
   node "<base dir>/apply-lut.mjs" "source.mov" "sample.mp4" --technical "camera-to-709.cube" --style warm --intensity 0.7 --preview
   node "<base dir>/apply-lut.mjs" "source.mov" "sample.mp4" --technical "camera-to-709.cube" --creative "finish.cube" --preview
   ```

4. After approval, repeat the same settings on the **original** with a new output name and omit `--preview`. The helper preserves framing, source resolution and audio tracks, producing Rec.709 H.264 in MP4 or MOV. It copies audio when compatible and converts unsupported MP4 audio to AAC. Preview is 8-bit for playback. The full export retains common 10-bit YUV inputs. Use this graded copy as input to further edits. Do not add the same look again.

The helper accepts local 3D `.cube` files up to 16 MB with 2–65 points per axis. For an invalid LUT, request a compatible file. If a creative effect is only needed on part of the video, first convert the entire Log clip with the technical LUT alone and then use a timed layer on the corrected file.

## Standard looks and timed layers
1. Run `bash "<this skill's folder>/../../setup.sh"` (the skill folder is the "Base directory" shown above). The first time it installs the engine into `~/.pixelpop/engine` (10–40 minutes depending on the connection, ~3.5 GB; run it in the background if you can): tell the person in one line that this happens only once. Afterwards it prints `READY` instantly.
   If it prints `MISSING_FFMPEG`, `MISSING_NODE` or `MISSING_PYTHON`, install that yourself (Mac: `brew`, Windows: `winget`, Linux: `apt`) and run it again. On Windows use Git Bash. Warnings starting with `WARN_` are informational (the engine falls back automatically).
2. Read `~/.pixelpop/engine/EDITOR.md` and follow its flow: video, moments, plan, control stills, render. Read the brand style from `.pixelpop/design-system.md` in the project (see EDITOR.md "Style").

## When to use it
- If the person doesn't say the section, it goes over the whole video (`from` 0, `to` = duration) with `"transition": 0`.
- For a specific moment (a memory in black and white, for example) put it only on that phrase: it eases in and out.
- If they describe a style in other words ("warmer", "movie-like", "retro"), pick the closest one.

## Layer
```json
{"effect": "look", "from": 0, "to": 30.5, "style": "cinema", "transition": 0}
```
Options: `style`: `warm`, `cool`, `cinema`, `bw`, `vintage` or `vivid` (`cinema` by default); `intensity` (1; from 0.3 to 1); `transition` (0.3 s in and out; 0 = no transition).

Can be combined with any other effect in the pack in the same plan (see EDITOR.md).
