# Audio library (royalty-free)

Drop **only audio you are licensed to use** here. The video editor looks here first for music and sound effects.

```
music/   background music  (e.g. music/upbeat/track-name.mp3)
sfx/     sound effects     (e.g. sfx/whoosh/whoosh-fast-01.wav)
```

Use sub-folders as tags (`music/calm`, `music/energetic`, `sfx/whoosh`, `sfx/pop`, `sfx/impact`, `sfx/ui`...).
Ask for `/audio-library` (or run `python3 engine/audio/library.py index --bpm`) to build `manifest.json`
with duration, loudness, BPM and tags.

## Licensing rules
- Allowed: CC0, CC-BY (credit is written automatically to `credits.md`), your own recordings, purchased licenses.
- Forbidden: NC (non-commercial), ND (no derivatives), SA (share-alike), anything ripped from platforms.
- Record the source and license of every file in `LICENSES.md` (one line per file or folder).

Audio files are stored with Git LFS (see `.gitattributes`).

## No audio of your own yet
The search still answers: after the libraries it looks in real-sfx's CC0 interface pack (`~/.pixelpop/real-sfx/library`,
downloaded by `setup.sh` or `library.py get-real-sfx`) and then asks Openverse for CC0 / CC-BY sounds and music.
`library.py fetch <id> sfx|music --tag <word>` saves the chosen one in the personal library with its license line.

## Audio you may use but not redistribute (Pixabay and similar)
The Pixabay Content License lets you use its music and sound effects in videos (no credit needed) but **not** hand out the
raw files, so they must never be committed here. They live in your **personal library**, `~/.pixelpop/library/audio`
(same `music/` and `sfx/` layout, searched before this one), and this repo only ships the list: `catalog.json`.

`catalog.json` is a starter pack of 26 Pixabay files (6 café/lofi tracks, 20 transitions, glitches, pops, UI clicks…) with
the page each one comes from. To get them:
1. Open each `source` link and download the file (keep the name Pixabay gives it).
2. Run `python3 engine/audio/library.py import <download folder>`: it places every catalog file it finds in the right
   tag folder of the personal library, writes its license line and indexes it. It prints what is still missing.

To add more files to the pack, add an entry to `catalog.json` (`path`, `source`, `author`).

After adding audio, run `bash scripts/sync-engine.sh` so the copy inside the `pixel-pop-video` plugin
(what users get when they install from GitHub) is updated, then commit both.
