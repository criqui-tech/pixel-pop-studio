---
name: studio
description: Runs the full content pipeline from an idea or goal to a publish-ready piece (research, plan, hooks, script or copy, image or video, review), with approval between phases. Use with /studio, or when someone asks to "create content", "make a post/reel/carousel about X", "help me with my social media" or anything that spans several phases.
---

# /studio

The general command: turns an idea, a goal or a whole month into finished pieces, phase by phase.

## First
1. Read `STUDIO.md` (two folders above this skill's base directory: `<base dir>/../../STUDIO.md`) and apply its **brand gate**.
2. If `.pixelpop/` does not exist, start with `/brand` (say it is a one-time step per project).

## Flow
1. **Understand the ask** in one exchange: goal (reach / trust / sales), platform(s), piece type(s), deadline, any real data (prices, dates, links). Ask only what is missing, in one message with options.
2. **Route** (planning first — it is the heart of the plugin):
   - "Planifica mi mes / semana", many pieces, a strategy → `/research` (four agents in parallel, if no recent research) + `/ideas` (the person's ideas and the backlog) → `/content-plan`.
   - "¿Qué publico esta semana?", "¿qué está de moda?" → `/trends`.
   - "Tengo una idea", "anota esto" → `/ideas`.
   - An upcoming event (wedding, corporate, concert…) → `/event-coverage` (capture plan + before/during/after pack) → `/content-plan`.
   - Stories for today → `/stories`.
   - Ads creatives → `/ad-angles`. Account health or an influencer/vendor check → `/audit`. Personal brand or collaborations → `/brand` (personal-brand mode) and `/media-kit`.
   - One piece → write `brief.md` (goal, content type, audience pain from `brand.md`, angle, format, CTA type) and continue.
3. **Hook** → `/hook` rules. Get approval on the hook (it decides the piece).
4. **Body**: video → `/script`; image/carousel → `/story` (carousel narrative) + `/copy`.
5. **CTA** → `/cta` (exactly one).
6. **Production**:
   - Image pieces → `/post`, `/carousel`, `/banner`, `/flyer`, `/thumbnail`, `/story-frame` (always ask format and size).
   - Video → `/video-edit` (recorded footage), `/video-generate` (AI clips) or `/video-assemble` (mixed) from the `pixel-pop-video` plugin; the script decides which.
7. **Review** → `/review`, fix, deliver: list of files + the post caption ready to paste.

## Rules
- Show a short summary table after each phase and wait for "ok" before the next, unless the person asked to go straight through.
- Keep everything for a piece in `content/pieces/YYYY-MM-DD-slug/`.
