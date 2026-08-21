# Architecture

Ekalavya is a Vue 3 single-page app. It is deliberately structured so that the
UI never talks to a backend directly — everything routes through one seam.

## Layers

```
Views (pages)  ──►  Stores (Pinia)  ──►  Services  ──►  Neural Fortress (RAG)
                                             │
                                             └─►  local mock data (until connected)
```

- **Views** (`src/views`) — Landing, Upload, Curriculum, Materials, Practice,
  About, NotFound. Pure presentation + user interaction.
- **Stores** (`src/stores`) — `learning` (intake, curriculum, progress,
  streaks), `preferences` (theme, reduced motion, larger text). Both persist to
  `localStorage` via the `persist` plugin.
- **Services** (`src/services/neuralFortress.ts`) — the single integration point.
  Returns mock data when no backend is configured; calls the RAG engine when it
  is.

## Why the single seam matters

Every RAG touchpoint is isolated in one file. Connecting Neural Fortress is a
config + mapping change there, with **zero** edits to views or stores. See
**[[Connecting Neural Fortress]]**.

## Content engine

`src/services/contentEngine.ts` generates real curricula offline — subject
detection across ten domains, level-based tier filtering, timeframe-driven
module counts, concept-driven materials and a rotating question generator.
This is what makes Phase 1 genuinely usable. Neural Fortress replaces it in
Phase 2 without any change to views or stores.

## Design system

"Focused ink on warm paper" — deep indigo anchor, warm off-white background,
teal for progress and amber for streaks (deliberately not red/green, so state
survives colour-vision deficiency). Every pairing is verified against WCAG 2.1
AA; the lowest ratio in the system is 5.25:1. Tokens live in
`src/assets/index.css` and `tailwind.config.ts`. Learners can override theme,
motion, and text size at runtime, and those choices persist.
