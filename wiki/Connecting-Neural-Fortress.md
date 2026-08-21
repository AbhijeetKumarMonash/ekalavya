# Connecting Neural Fortress (Phase 2)

Neural Fortress is our advanced Retrieval-Augmented Generation (RAG) system. It
becomes the platform's brain. The app is ready for it — connection is one file.

## Steps

1. Copy `.env.example` to `.env`:
   ```
   VITE_NEURAL_FORTRESS_URL=https://your-neural-fortress-host
   VITE_NEURAL_FORTRESS_KEY=optional-api-key
   ```
   With the URL set, `neuralFortressConnected` flips to `true` and the app calls
   the real backend instead of mock data.

2. Confirm the four touchpoints in `src/services/neuralFortress.ts` match your
   backend. Each maps naturally onto a RAG operation:

   | Function | Endpoint | RAG role |
   |---|---|---|
   | `parseSyllabus` | `POST /syllabus/parse` | Ingest / index the source document |
   | `generateCurriculum` | `POST /curriculum/generate` | Retrieve + generate a structured path |
   | `getMaterials` | `POST /materials` | Retrieve relevant resources for a step |
   | `getPracticeQuestion` | `POST /practice/question` | Generate grounded questions from context |

3. Map request/response shapes. The domain types in the same file
   (`CurriculumStep`, `Material`, `PracticeQuestion`, `LearnerIntake`) are the
   contract both sides agree on. Adjust the mapping if your API differs.

## What does NOT change

Views and stores are untouched. They already call these functions and don't know
or care whether the data came from mock or from Neural Fortress.
