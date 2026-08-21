/**
 * Neural Fortress integration seam.
 * ---------------------------------------------------------------------------
 * This is the ONE place the app talks to a backend. Every view calls these
 * functions and never fetches directly, so connecting Neural Fortress later
 * means filling in request/response mapping here and nothing else.
 *
 * Behaviour today:
 *   - VITE_NEURAL_FORTRESS_URL set  -> calls the real RAG backend.
 *   - not set                       -> uses the local content engine, which
 *     generates a real topic-aware curriculum offline.
 */

import {
  buildCurriculum,
  buildMaterials,
  buildQuestion,
} from "./contentEngine";

// ---------- Shared domain types (the contract) ----------

export interface LearnerIntake {
  goal: string;
  subject?: string;
  level?: string;
  duration?: string;
  learningStyle?: string;
  sourceFile?: string;
}

export interface CurriculumStep {
  id: number;
  title: string;
  /** One-line description of what this module covers. */
  summary?: string;
  /** Concepts taught — drives materials and practice questions. */
  concepts?: string[];
  duration: number; // minutes per focus session
  completed: boolean;
  materials: number;
}

export type MaterialType = "article" | "video" | "reference";

export interface Material {
  id: number;
  type: MaterialType;
  title: string;
  description: string;
  url: string;
  duration: string;
}

export interface PracticeOption {
  id: string;
  text: string;
}

export interface PracticeQuestion {
  text: string;
  options: PracticeOption[];
  correctAnswer: string;
  /** Why the correct answer is correct — shown after answering. */
  explanation?: string;
  /** Which concept this question tests. */
  concept?: string;
}

export interface CurriculumResult {
  steps: CurriculumStep[];
  domainLabel: string;
  topic: string;
}

// ---------- Transport ----------

const BASE_URL = import.meta.env.VITE_NEURAL_FORTRESS_URL ?? "";
const API_KEY = import.meta.env.VITE_NEURAL_FORTRESS_KEY ?? "";

/** True when a real Neural Fortress backend is configured. */
export const neuralFortressConnected = Boolean(BASE_URL);

async function nfRequest<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(API_KEY ? { Authorization: `Bearer ${API_KEY}` } : {}),
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    throw new Error(`Neural Fortress request failed: ${res.status} ${res.statusText}`);
  }
  return (await res.json()) as T;
}

// ---------- Public API used by the app ----------

export async function generateCurriculum(
  intake: LearnerIntake,
): Promise<CurriculumResult> {
  if (neuralFortressConnected) {
    return nfRequest<CurriculumResult>("/curriculum/generate", intake);
  }
  return buildCurriculum(intake);
}

export async function getMaterials(
  step: CurriculumStep,
  topic: string,
): Promise<Material[]> {
  if (neuralFortressConnected) {
    return nfRequest<Material[]>("/materials", { stepId: step.id, topic });
  }
  return buildMaterials(step, topic);
}

export async function getPracticeQuestion(
  step: CurriculumStep,
  topic: string,
): Promise<PracticeQuestion> {
  if (neuralFortressConnected) {
    return nfRequest<PracticeQuestion>("/practice/question", { stepId: step.id, topic });
  }
  return buildQuestion(step, topic);
}

/** Extract learning goals from an uploaded syllabus file. */
export async function parseSyllabus(file: File): Promise<LearnerIntake> {
  if (neuralFortressConnected) {
    const form = new FormData();
    form.append("file", file);
    const res = await fetch(`${BASE_URL}/syllabus/parse`, {
      method: "POST",
      headers: API_KEY ? { Authorization: `Bearer ${API_KEY}` } : {},
      body: form,
    });
    if (!res.ok) throw new Error(`Syllabus parse failed: ${res.status}`);
    return (await res.json()) as LearnerIntake;
  }
  // Offline: derive a goal from the filename, which is usually descriptive.
  const name = file.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ");
  return { goal: name, subject: name, sourceFile: file.name };
}
