<div align="center">

# 🏹 Ekalavya

### Learn anything. However your mind works.

*A personalized, self-paced learning platform built for every kind of learner —*
*the guru that Ekalavya never had.*

</div>

---

## Why "Ekalavya," and not "Dronacharya"?

This project began life as **Dronacharya**. We renamed it — on purpose.

In the Mahabharata, **Dronacharya** was a brilliant teacher and also a
gatekeeper. He turned away **Ekalavya**, a self-taught tribal boy, because of
his birth. Ekalavya learned archery anyway — alone, practising before a clay
likeness of the teacher who had rejected him — and became a master. Drona, to
protect his favourite student's supremacy, then demanded Ekalavya's right thumb
as his "teacher's fee," taking away the very skill he had refused to nurture.

Dronacharya stands for exclusion, favouritism, and learning gated behind
permission. **Ekalavya stands for the opposite:** mastery earned without
gatekeeping, learning that refuses to be denied.

A platform meant to teach *anyone, regardless of how their mind learns* should
not be named after the guru who turned a learner away. It should be named after
the learner who taught himself anyway.

**And here is the step above the old story:** Ekalavya had only a clay idol and
raw determination — and it cost him everything. This platform exists to give
every self-directed learner the patient, personalized, non-judgemental guide
that Ekalavya was denied. Same spirit. No thumb required.

---

## How the projects joined (September 2025)

Ekalavya is where two separate projects meet:

- **The learning experience** — the front door. Onboarding, personalized paths,
  focus timers, practice, and learner-controlled accessibility. (This repo.)
- **Neural Fortress** — the intelligence. An advanced Retrieval-Augmented
  Generation (RAG) system, built separately, that will ground and generate the
  actual teaching content.

In **September 2025** we decided to join them: the learning platform becomes the
face, Neural Fortress becomes the brain. To make that clean, the platform was
rebuilt from the React prototype into this Vue application — and renamed from
Dronacharya to Ekalavya in the same move.

Today the platform runs fully standalone on local mock data, so it can go live
before the brain is connected. Neural Fortress plugs in through a single
integration seam when we're ready (see below).

---

## What actually works right now

The app is functional standalone — it does not need Neural Fortress to be useful:

- **Your intake shapes the plan.** The topic you type is matched against a
  library of subject domains (web, programming, data science, maths, languages,
  design, business, science, music, humanities) with a structured fallback for
  anything else. Your stated level filters which tiers appear, your timeframe
  sets the number of modules, and your focus preference sets the timer length.
- **Working focus timer** that counts down, tracks minutes, and logs sessions.
- **Real progress**: tick modules complete, progress bar, and a dashboard with
  a 14-day activity strip, accuracy, and 11 unlockable badges.
- **Genuine streaks** computed from actual study dates, not hardcoded.
- **Practice questions** generated per module concept, cycling through concept x
  template pairings so questions vary, each with an explanation.
- **Study materials** linking to real Wikipedia / video / open-courseware
  searches for the module's concepts — no dead placeholder links.
- **Everything persists** to localStorage and survives a refresh.

Content generation lives in `src/services/contentEngine.ts`. Neural Fortress
replaces this engine in Phase 2; the types it returns are already the contract.

## Accessibility

The palette is "focused ink on warm paper" and every pairing is verified against
WCAG 2.1 AA — the lowest contrast ratio in the system is 5.25:1 (AA needs 4.5:1
for body text). Specifics:

- Warm off-white background rather than stark white: less glare in long sessions.
- Teal and amber for state instead of red/green, so status stays readable with
  colour-vision deficiency. State is never colour-only — icons and text carry it.
- Visible 3px keyboard focus outline that is never removed.
- Learner controls for theme, reduced motion, and larger text, all persisted.
- `prefers-reduced-motion` honoured by default.

## Tech stack

- **Vue 3** (`<script setup>`, TypeScript)
- **Vite** — dev server & build
- **Vue Router 4** — routing
- **Pinia** — state, with localStorage persistence
- **Tailwind CSS** — ADHD-friendly design tokens carried over from the prototype
- **lucide-vue-next** — icons

## Getting started

```sh
npm install
npm run dev          # http://localhost:8080
```

Production build:

```sh
npm run build        # type-checks, then outputs a static site to ./dist
npm run preview      # serve the production build locally
```

## Deploying (making it live)

`dist/` is a static single-page app — host it anywhere:

- **Netlify / Vercel:** build command `npm run build`, publish directory `dist`.
  Add an SPA fallback so every route serves `/index.html`.
- **GitHub Pages / any static host:** upload `dist/` and configure a rewrite so
  all paths serve `index.html` (needed for client-side routing).

## Connecting Neural Fortress (Phase 2)

The whole app talks to the backend through **one file**:
`src/services/neuralFortress.ts`. Nothing else fetches data directly, so wiring
in the RAG engine changes nothing in the UI.

Until it's connected, the app runs on local mock data. To connect it:

1. Copy `.env.example` to `.env` and set:
   ```
   VITE_NEURAL_FORTRESS_URL=https://your-neural-fortress-host
   VITE_NEURAL_FORTRESS_KEY=optional-api-key
   ```
2. Confirm the four RAG touchpoints match your backend's contract:

   | Function | Endpoint | RAG role |
   |---|---|---|
   | `parseSyllabus` | `POST /syllabus/parse` | Ingest / index the source document |
   | `generateCurriculum` | `POST /curriculum/generate` | Retrieve + generate a structured path |
   | `getMaterials` | `POST /materials` | Retrieve relevant resources per step |
   | `getPracticeQuestion` | `POST /practice/question` | Generate grounded questions from context |

3. Adjust request/response mapping in that one file if your shapes differ.

## Project structure

```
src/
├── config/brand.ts            # product name/tagline — rename in one place
├── services/neuralFortress.ts # the ONLY backend integration point
├── stores/
│   ├── learning.ts            # intake, curriculum, progress, streaks
│   ├── preferences.ts         # theme, reduced motion, larger text
│   └── persist.ts             # localStorage persistence plugin
├── router/index.ts
├── composables/useToast.ts
├── components/                # AppNav, AppButton, AppCard, AppProgress, StepCard, AppToaster
└── views/                     # Landing, Upload, Curriculum, Materials, Practice, About, NotFound
```

## Documentation

Longer-form docs live in the **[project Wiki](../../wiki)**:
Why Ekalavya · Architecture · Connecting Neural Fortress · Running locally.

## Renaming

Change `src/config/brand.ts` and the `<title>`/meta in `index.html`. Done.
