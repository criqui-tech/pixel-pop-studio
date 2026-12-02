# Platform specs and safe zones

Always **ask the user which format and size** before producing a piece, offering these presets
(pre-select the defaults from `.pixelpop/config.json`). Specs change; if the user reports a new spec, follow the user.

## Image presets
| Preset | Size (px) | Ratio | Notes |
|---|---|---|---|
| ig-portrait (feed, recommended) | 1080×1350 | 4:5 | Max feed real estate; grid crops to 3:4 center |
| ig-square | 1080×1080 | 1:1 | |
| ig-carousel | 1080×1350 per slide | 4:5 | 2–20 slides, all the same ratio |
| story / reel cover | 1080×1920 | 9:16 | |
| tiktok-photo | 1080×1920 | 9:16 | Photo mode carousel |
| facebook-post | 1080×1350 or 1200×630 | 4:5 / 1.91:1 | |
| linkedin-post | 1200×1500 or 1200×627 | 4:5 / 1.91:1 | |
| linkedin-carousel (PDF) | 1080×1350 per page | 4:5 | export as PDF |
| x-post | 1600×900 | 16:9 | |
| youtube-thumbnail | 1280×720 | 16:9 | < 2 MB, readable at small size |
| youtube-banner | 2560×1440 | 16:9 | safe area 1546×423 centered |
| pinterest | 1000×1500 | 2:3 | |
| web-banner-hero | 1920×1080 or custom | — | ask for exact size |
| flyer-print | A5 / A4 / letter at 300 dpi | — | ask for bleed (3 mm) and CMYK needs |

## Video presets
| Preset | Size | Notes |
|---|---|---|
| vertical (Reels, TikTok, Shorts, Stories) | 1080×1920, 30 fps | Shorts ≤ 3 min; Reels up to 3 min recommended ≤ 90 s for reach |
| horizontal (YouTube, LinkedIn, web) | 1920×1080 (or 3840×2160) | |
| square | 1080×1080 | |
| portrait-feed | 1080×1350 | 4:5 feed video |

## Safe zones (vertical 1080×1920)
- Keep text and faces out of: **top 220 px** (status/profile), **bottom 420 px** (caption, CTA buttons, audio), **right 140 px** (like/comment/share rail).
- Safe text box ≈ x 60–940, y 220–1500.
- Captions sit around y ≈ 1150–1400 (lower third, above the caption area), or center for "impact" styles.
- 4:5 posts are cropped to 3:4 (1080×1440 center) in the profile grid — keep the hook inside it.

## Durations (guidance)
- Hook-first shorts: 7–15 s for reach, 20–45 s for value, 60–90 s for stories/tutorials.
- Carousels: 5–10 slides is the sweet spot.
- Long-form YouTube: chapters every 1–3 min; pattern interrupt every 3–5 s in the first 30 s.
