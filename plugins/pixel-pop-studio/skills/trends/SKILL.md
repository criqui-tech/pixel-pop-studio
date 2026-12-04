---
name: trends
description: Weekly trend radar for the brand - launches the trend-scout and calendar-scout agents in parallel and returns the 5–10 trends and dates worth using this week, each adapted to the brand's sector with a publish-by date. Use with /trends, or when someone asks "¿qué publico esta semana?", "¿qué está de moda?", "tendencias", or wants quick, current content ideas.
---

# /trends

Quick, sourced radar of what is worth posting **now**, adapted to the brand's sector (event production first).

## First
1. Read `<base dir>/../../STUDIO.md` (sections 1, 2b and 2c). Trends can run without brand files, but read `brand.md` (sector, city, pillars, platforms) if it exists; if there is no sector, ask it in one line.
2. Read the brand's sector section in `<base dir>/../../knowledge/sectors.md` and `<base dir>/../../knowledge/content-types.md`.

## Flow
1. Brief (from `brand.md`, ask only what is missing): sector + subsector, city/country, platforms, window (default: next 7–14 days from today).
2. Launch **in parallel** `trend-scout` and `calendar-scout` (STUDIO.md 2b). If the person mentioned competitors, also `competitor-analyst`.
3. Merge and filter: keep trends with fit high/medium, a source and a lifespan that still allows publishing. Drop music-only meme trends for local businesses unless the person wants pure reach.
4. For each kept item write the brand adaptation: concrete piece (format + hook + what to show), production effort (S/M/L, recorded vs. AI vs. image) and **publish-by date**.

## Output (`content/trends/YYYY-MM-DD.md`, in the brand language)
- 5 bullets: the week in a nutshell.
- Table: # · tendencia/fecha · tipo · por qué sirve a la marca · pieza propuesta (formato + hook) · esfuerzo · publicar antes de · fuente.
- "Evitar esta semana" (1–5 bullets).
Then ask which ones go to the idea bank: append the approved ones to `content/ideas.md` (format in `/ideas`) with status `aprobada` and their deadline. Offer `/content-plan` to schedule them or `/script` / `/post` to produce one right away.
