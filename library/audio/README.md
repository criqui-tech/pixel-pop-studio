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

After adding audio, run `bash scripts/sync-engine.sh` so the copy inside the `pixel-pop-video` plugin
(what users get when they install from GitHub) is updated, then commit both.
