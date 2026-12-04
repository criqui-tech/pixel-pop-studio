---
name: ideas
description: Idea bank for content - captures the person's loose ideas (text, voice-note transcripts, reference photos or links), develops each into angles with hook type, format and goal, scores them and saves them to content/ideas.md, the backlog that feeds /content-plan. Can also squeeze one idea into 5–10 pieces. Use with /ideas, or when someone says "tengo una idea", "anota esto", "¿qué más puedo sacar de esto?" or wants to brainstorm content.
---

# /ideas

The person's ideas are the raw material of the plan. This skill catches them, sharpens them and keeps them ordered.

## First
1. Read `<base dir>/../../STUDIO.md` and apply the brand gate (needs `brand.md`; `voice.md` only if writing hooks).
2. Read `<base dir>/../../knowledge/hooks.md`, `content-types.md` and the brand's sector in `sectors.md`.
3. Read `content/ideas.md` if it exists (avoid duplicates; build on existing ideas).

## Modes
- **Capture** (default): the person dumps one or many ideas. For each one:
  1. Restate it in one line.
  2. Develop 1–3 **angles**: pain/desire from `brand.md` (the 10 pains) · lens (contrarian, tutorial, story, proof, behind the scenes…) · content type and goal (reach / community / authority / sales, from `content-types.md`) · format and platform · suggested hook (type + one line in the brand voice) · production path (recorded / AI / image / mixed) and what footage it needs.
  3. Score 1–5: **potencial** (does it hit a real pain or trend?), **esfuerzo** (5 = easy), **encaje** with the brand. Total = sum.
- **Squeeze** ("exprímela"): one idea → 5–10 pieces across formats and goals (reel, carousel, stories sequence, post, long video, live), each with its angle and hook. For event production, squeeze one event into before/during/after pieces (see `/event-coverage`).
- **Brainstorm**: if the person has no idea, propose 10 grounded in the brand's pains, the sector playbook and the latest `content/trends/` or `content/research/` file (offer `/trends` if none is recent). Mark which come from a trend and its deadline.

Never invent results, clients, prices or events: if an idea needs proof the brand doesn't have, write "necesita: …".

## Output — `content/ideas.md` (create if missing; append, never delete)
```markdown
# Banco de ideas
| ID | Idea | Ángulo | Objetivo | Formato | Hook sugerido | Puntaje (P/E/En) | Estado | Vence | Origen |
|----|------|--------|----------|---------|---------------|------------------|--------|-------|--------|
| I-012 | ... | ... | alcance | reel 9:16 | ... | 5/4/5 = 14 | nueva | 2026-12-20 | persona / tendencia / investigación |
```
Estados: `nueva` → `aprobada` → `en plan` (with plan file) → `producida` → `publicada` / `descartada`.
Show the new rows sorted by score, recommend the top 3 in one line each, and offer `/content-plan` (to schedule) or `/script` / `/post` (to produce one now).
