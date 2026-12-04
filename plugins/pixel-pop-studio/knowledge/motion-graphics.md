# Motion graphics — rules

The prompt is ~10% of a good motion piece; the harness (rules, references, feedback loop) is the other 90%.
These rules are read by `/script` (to plan shots) and by the `pixel-pop-video` editor (to build them).

## How video is made here
Claude writes **code**, not pixels: Remotion compositions rendered by the engine, composited over recorded footage,
AI-generated clips (provider: APIMart) or plain backgrounds. Mixed pipelines are normal: generated or filmed plate +
code-driven graphics, captions and transitions on top.

## Motion Studio rules
1. **Render contract** — fixed fps (30 unless the source differs), exact output size from `platform-specs.md`, everything inside safe zones, deterministic (same plan → same video).
2. **Look** — always from `.pixelpop/design-system.md` (colors, fonts, radius, motion style). Banned generic looks: centered white text on a purple gradient, stock-template lower thirds, default system fonts, random emoji rain.
3. **Sound** — every visible motion event that matters has a sound decision (see "Sound" below). Music carries the piece; SFX punctuate.
4. **Feedback loop** — render control stills, score them, fix, repeat (see "Critique").

## Shot planning
- 15 s ≈ **6–8 shots**; 30 s ≈ 10–14; long-form: change something on screen at least every **3–5 s** (cut, zoom, graphic, B-roll, angle).
- Before writing any code, produce a **state list on a beat grid** table: `time · shot · what is on screen · motion · transition in/out · sound`.
- Text enters and exits with intent (slide, mask reveal, scale-pop, blur-in), consistent across the piece. Pick 1–2 entry styles per video.
- One continuous design language: e.g. "one container never cuts; every state is the same element changing size, radius and fill while content swaps behind a short blur".
- Ease, don't lerp: use springs or ease-in-out; no linear motion except for tickers/progress.

## Retention (short vertical video)
- Visual change every **≤3 s** in shorts (cut, punch-in, B-roll, graphic, angle); no dead start, no intro before the hook.
- Progressive stimulus: energy builds toward the payoff; cap ~1 graphic entering per second, ≤2 graphics on screen besides captions.
- Cuts and zooms before flashy transitions; no outdated styles (WordArt text, default glows, emoji rain); natural saturation.
- Organic or produced — not half-way.

## Transitions — pick by energy
| Energy | Transitions |
|---|---|
| Calm / premium | crossfade, soft zoom, luma wipe, light leak |
| Medium | slide/push, mask/shape wipe, zoom-through |
| High / hype | whip-pan, glitch, flash, film burn, shake on impact |
Never mix more than 2–3 transition families in one video. Cuts on the beat or on the spoken key word.

## Long-form resources
- **Lower thirds** for names/roles; **chapter cards** every section; **progress bar** for tutorials; **social banner** (handle + follow invite) once around 30–40% and in the end screen; **B-roll** to illustrate every abstract claim; **data charts** for numbers; **end screen** with one CTA.

## Style transfer from a reference
1. Extract a frame every 0.5 s from the reference video.
2. Write `style-guide.md`: palette, type, shot lengths, transition types, camera moves, texture/grain, how text enters and exits.
3. Write `shotlist.md` for the new piece.
4. **Take the grammar of the reference, never its content, logos, characters or music.**

## Sound
- Music carries the film; **2–5 SFX per 15 s motion piece**, 4–8 per 30 s talking-head edit.
- Hits start ~80 ms **before** the picture change and peak ~60 ms after it; whooshes peak on the fastest frame.
- Hits sit ~18 dB over the music bed at that moment; UI ticks ~8 dB over.
- No musical notes (marimba, bells) as SFX. Cut music on bar lines; land the drop on the hero reveal.
- Master −14 LUFS integrated, true peak ≤ −1 dBTP. Music ducks under voice.
- Source order: brand/project audio → personal library and `library/audio` → real-sfx's CC0 interface pack → Openverse (CC0/CC-BY only, downloaded into the personal library) → synthesized (earshot) → built-in sounds. See `copyright.md`.

## Critique loop
Score each control still / draft 1–10 on: hook strength, readability, brand fidelity, rhythm, motion polish, sound sync, safe zones.
Fix everything below **8** and re-render. Stop after 3 loops and report what still scores low.

## Director's brief (use in `/script` for motion-heavy pieces)
Film in one line · references · tools/keys available · character/product bible · beat sheet · on-screen text · approval gate · critique loop · deliverables (sizes, formats, captions .srt).
