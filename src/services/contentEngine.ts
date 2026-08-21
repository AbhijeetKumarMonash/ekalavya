/**
 * Content engine
 * ---------------------------------------------------------------------------
 * Turns a learner's intake into a real, topic-aware curriculum — deterministic,
 * offline, no AI required. This is what makes the app genuinely usable before
 * Neural Fortress is connected.
 *
 * When Neural Fortress (RAG) is wired up in Phase 2 it replaces this engine
 * wholesale; the shape of what it returns is already defined by the types in
 * `neuralFortress.ts`, so nothing else in the app has to change.
 */

import type {
  CurriculumStep,
  LearnerIntake,
  Material,
  PracticeQuestion,
} from "./neuralFortress";

// ---------------------------------------------------------------------------
// Topic library
// ---------------------------------------------------------------------------

interface Phase {
  title: string;
  summary: string;
  /** Concepts taught in this phase — drives materials and question generation. */
  concepts: string[];
  /** Difficulty tier: 1 = foundational, 2 = core, 3 = advanced. */
  tier: 1 | 2 | 3;
}

interface Domain {
  key: string;
  label: string;
  keywords: string[];
  phases: Phase[];
}

const DOMAINS: Domain[] = [
  {
    key: "web",
    label: "Web development",
    keywords: ["web", "html", "css", "javascript", "js", "react", "vue", "frontend", "front-end", "website", "fullstack", "full-stack", "node", "typescript"],
    phases: [
      { tier: 1, title: "How the web works", summary: "Clients, servers, and what actually happens when you open a page.", concepts: ["HTTP request/response cycle", "the DOM", "browser rendering", "URLs and domains"] },
      { tier: 1, title: "Structuring pages with HTML", summary: "Semantic markup that machines and screen readers understand.", concepts: ["semantic elements", "document structure", "forms and inputs", "accessibility landmarks"] },
      { tier: 1, title: "Styling with CSS", summary: "The box model, layout, and making designs responsive.", concepts: ["the box model", "flexbox", "CSS grid", "media queries", "specificity"] },
      { tier: 2, title: "JavaScript fundamentals", summary: "Variables, control flow, functions, and data structures.", concepts: ["variables and scope", "functions and closures", "arrays and objects", "the event loop"] },
      { tier: 2, title: "Interactive pages", summary: "Responding to users by manipulating the page at runtime.", concepts: ["DOM manipulation", "event listeners", "form validation", "fetch and APIs"] },
      { tier: 2, title: "Component-based frameworks", summary: "Building UIs from reusable, state-driven pieces.", concepts: ["components", "props and state", "reactivity", "conditional rendering"] },
      { tier: 3, title: "State and data flow", summary: "Managing shared state without tangling your app.", concepts: ["state management", "unidirectional data flow", "side effects", "caching"] },
      { tier: 3, title: "Shipping to production", summary: "Building, deploying, and keeping a site fast.", concepts: ["build tools", "bundling", "deployment", "performance budgets"] },
    ],
  },
  {
    key: "programming",
    label: "Programming",
    keywords: ["python", "programming", "coding", "java", "c++", "rust", "go", "software", "algorithm", "data structure", "computer science"],
    phases: [
      { tier: 1, title: "Syntax and first programs", summary: "Getting code running and reading error messages without fear.", concepts: ["variables and types", "input and output", "running a program", "reading stack traces"] },
      { tier: 1, title: "Control flow", summary: "Making programs decide and repeat.", concepts: ["conditionals", "loops", "boolean logic", "early returns"] },
      { tier: 2, title: "Functions and decomposition", summary: "Breaking problems into named, testable pieces.", concepts: ["function parameters", "return values", "scope", "pure functions"] },
      { tier: 2, title: "Data structures", summary: "Choosing the right container for the job.", concepts: ["lists and arrays", "dictionaries and maps", "sets", "when to use each"] },
      { tier: 2, title: "Working with files and data", summary: "Reading, transforming, and writing real data.", concepts: ["file I/O", "parsing formats", "error handling", "data validation"] },
      { tier: 3, title: "Algorithms and complexity", summary: "Reasoning about whether your solution will scale.", concepts: ["Big-O notation", "searching", "sorting", "time vs space tradeoffs"] },
      { tier: 3, title: "Structuring larger programs", summary: "Organising code so it survives past week one.", concepts: ["modules", "abstraction", "testing", "version control"] },
    ],
  },
  {
    key: "data",
    label: "Data science & ML",
    keywords: ["data science", "machine learning", "ml", "ai", "statistics", "pandas", "analytics", "neural network", "deep learning", "data analysis"],
    phases: [
      { tier: 1, title: "Thinking in data", summary: "What a dataset is and what questions it can answer.", concepts: ["observations and features", "data types", "populations vs samples", "framing a question"] },
      { tier: 1, title: "Cleaning and exploring", summary: "Most of the work: getting data into usable shape.", concepts: ["missing values", "outliers", "summary statistics", "exploratory plots"] },
      { tier: 2, title: "Statistical foundations", summary: "The reasoning that keeps conclusions honest.", concepts: ["distributions", "correlation vs causation", "hypothesis testing", "confidence intervals"] },
      { tier: 2, title: "Visualising findings", summary: "Charts that reveal rather than decorate.", concepts: ["chart selection", "encoding data visually", "misleading axes", "storytelling with data"] },
      { tier: 2, title: "Supervised learning", summary: "Training models to predict from labelled examples.", concepts: ["features and labels", "train/test split", "regression", "classification"] },
      { tier: 3, title: "Evaluating models", summary: "Knowing whether a model is actually any good.", concepts: ["overfitting", "cross-validation", "precision and recall", "baseline comparison"] },
      { tier: 3, title: "Putting models to work", summary: "From notebook to something people can use.", concepts: ["feature pipelines", "model deployment", "monitoring drift", "ethical risks"] },
    ],
  },
  {
    key: "math",
    label: "Mathematics",
    keywords: ["math", "maths", "mathematics", "calculus", "algebra", "geometry", "trigonometry", "linear algebra", "probability"],
    phases: [
      { tier: 1, title: "Numbers and operations", summary: "Rebuilding confidence with the basics that everything rests on.", concepts: ["order of operations", "fractions", "negative numbers", "exponents"] },
      { tier: 1, title: "Algebraic thinking", summary: "Using symbols to describe relationships.", concepts: ["variables", "solving equations", "inequalities", "rearranging formulas"] },
      { tier: 2, title: "Functions and graphs", summary: "Seeing relationships as shapes.", concepts: ["function notation", "linear functions", "quadratics", "reading graphs"] },
      { tier: 2, title: "Rates of change", summary: "How quantities move — the door to calculus.", concepts: ["slope", "limits", "derivatives", "interpreting rates"] },
      { tier: 3, title: "Accumulation", summary: "Adding up infinitely many small pieces.", concepts: ["integrals", "area under a curve", "fundamental theorem", "applications"] },
      { tier: 3, title: "Proof and reasoning", summary: "Why mathematical statements are true, not just useful.", concepts: ["logical structure", "proof by induction", "counterexamples", "generalisation"] },
    ],
  },
  {
    key: "language",
    label: "Language learning",
    keywords: ["language", "spanish", "french", "german", "japanese", "english", "mandarin", "hindi", "italian", "korean", "speak", "fluent", "grammar", "vocabulary"],
    phases: [
      { tier: 1, title: "Sounds and script", summary: "Hearing and reading the language before speaking it.", concepts: ["pronunciation", "alphabet or script", "stress and intonation", "listening discrimination"] },
      { tier: 1, title: "Survival phrases", summary: "The hundred expressions that carry real conversations.", concepts: ["greetings", "questions", "numbers and time", "politeness registers"] },
      { tier: 2, title: "Core grammar", summary: "The skeleton that lets you build your own sentences.", concepts: ["word order", "verb conjugation", "tenses", "agreement"] },
      { tier: 2, title: "Building vocabulary", summary: "Learning words so they stick, not so they fade.", concepts: ["spaced repetition", "word families", "collocations", "context learning"] },
      { tier: 2, title: "Speaking and listening", summary: "Producing the language under real-time pressure.", concepts: ["shadowing", "conversation strategies", "handling gaps", "accent and rhythm"] },
      { tier: 3, title: "Fluency and nuance", summary: "Idiom, register, and sounding like yourself.", concepts: ["idioms", "formal vs informal", "cultural context", "reading for pleasure"] },
    ],
  },
  {
    key: "design",
    label: "Design",
    keywords: ["design", "ui", "ux", "graphic", "figma", "typography", "illustration", "product design", "visual"],
    phases: [
      { tier: 1, title: "Principles of visual design", summary: "The rules behind why some layouts just work.", concepts: ["hierarchy", "contrast", "alignment", "white space"] },
      { tier: 1, title: "Colour and type", summary: "The two decisions that set the whole tone.", concepts: ["colour theory", "type scale", "pairing typefaces", "readability"] },
      { tier: 2, title: "Layout and composition", summary: "Organising space so attention flows where you intend.", concepts: ["grid systems", "balance", "rhythm", "responsive layout"] },
      { tier: 2, title: "Designing for people", summary: "Research and accessibility as design inputs.", concepts: ["user research", "accessibility", "usability testing", "personas"] },
      { tier: 3, title: "Prototyping and systems", summary: "From single screens to consistent products.", concepts: ["wireframing", "design systems", "components", "handoff"] },
    ],
  },
  {
    key: "business",
    label: "Business & marketing",
    keywords: ["business", "marketing", "startup", "finance", "entrepreneur", "management", "sales", "economics", "product management"],
    phases: [
      { tier: 1, title: "How businesses create value", summary: "The core exchange underneath every company.", concepts: ["value proposition", "customers and segments", "revenue models", "costs"] },
      { tier: 1, title: "Understanding the market", summary: "Who you serve and who else is serving them.", concepts: ["market research", "competitor analysis", "positioning", "demand"] },
      { tier: 2, title: "Reaching customers", summary: "Getting attention and converting it.", concepts: ["channels", "messaging", "funnels", "retention"] },
      { tier: 2, title: "Money and measurement", summary: "Reading the numbers that tell you the truth.", concepts: ["unit economics", "cash flow", "key metrics", "budgeting"] },
      { tier: 3, title: "Strategy and growth", summary: "Choosing what not to do.", concepts: ["competitive advantage", "scaling", "prioritisation", "risk"] },
    ],
  },
  {
    key: "science",
    label: "Science",
    keywords: ["physics", "chemistry", "biology", "science", "astronomy", "geology", "neuroscience", "anatomy", "ecology"],
    phases: [
      { tier: 1, title: "How science works", summary: "Evidence, models, and why they get revised.", concepts: ["hypothesis and evidence", "controlled experiments", "models", "peer review"] },
      { tier: 1, title: "Core vocabulary and units", summary: "The shared language of measurement.", concepts: ["units and scale", "notation", "measurement error", "orders of magnitude"] },
      { tier: 2, title: "Foundational principles", summary: "The handful of laws that explain the most.", concepts: ["conservation laws", "energy", "systems and equilibrium", "cause and mechanism"] },
      { tier: 2, title: "Working through problems", summary: "Applying principles to unfamiliar situations.", concepts: ["problem decomposition", "estimation", "dimensional analysis", "sanity checks"] },
      { tier: 3, title: "Current understanding", summary: "Open questions and where the field is moving.", concepts: ["frontier research", "competing explanations", "limitations of models", "applications"] },
    ],
  },
  {
    key: "music",
    label: "Music",
    keywords: ["music", "guitar", "piano", "singing", "theory", "instrument", "drums", "composition", "producer"],
    phases: [
      { tier: 1, title: "Sound and notation", summary: "Reading and hearing what music is made of.", concepts: ["pitch", "rhythm and meter", "notation", "ear training"] },
      { tier: 1, title: "First technique", summary: "Physical fundamentals that prevent bad habits.", concepts: ["posture", "hand position", "tone production", "practice routines"] },
      { tier: 2, title: "Harmony basics", summary: "Why certain notes belong together.", concepts: ["scales", "intervals", "chords", "keys"] },
      { tier: 2, title: "Playing real pieces", summary: "Applying technique to actual repertoire.", concepts: ["phrasing", "dynamics", "sight-reading", "memorisation"] },
      { tier: 3, title: "Improvisation and writing", summary: "Making music that is yours.", concepts: ["chord progressions", "improvisation", "song structure", "arrangement"] },
    ],
  },
  {
    key: "history",
    label: "History & humanities",
    keywords: ["history", "philosophy", "literature", "politics", "sociology", "psychology", "anthropology", "law"],
    phases: [
      { tier: 1, title: "Framing the subject", summary: "Key periods, figures, and why they matter.", concepts: ["chronology", "key figures", "major turning points", "historiography"] },
      { tier: 1, title: "Reading sources critically", summary: "Distinguishing evidence from interpretation.", concepts: ["primary sources", "bias and perspective", "context", "corroboration"] },
      { tier: 2, title: "Causes and consequences", summary: "How events connect across time.", concepts: ["causation", "long vs short-term causes", "continuity and change", "counterfactuals"] },
      { tier: 2, title: "Competing interpretations", summary: "Why scholars disagree about the same facts.", concepts: ["schools of thought", "debate and revision", "evidence weighting", "argument structure"] },
      { tier: 3, title: "Building your own argument", summary: "Writing with evidence and defensible claims.", concepts: ["thesis construction", "citing evidence", "addressing counterarguments", "synthesis"] },
    ],
  },
];

/** Structure applied when the topic isn't in the library — still specific to the goal. */
function genericPhases(topic: string): Phase[] {
  return [
    { tier: 1, title: `Orientation: the landscape of ${topic}`, summary: `Get the map before the territory — key terms, scope, and why ${topic} works the way it does.`, concepts: ["core vocabulary", "scope and boundaries", "common misconceptions", "why it matters"] },
    { tier: 1, title: `Foundations of ${topic}`, summary: `The handful of ideas that everything else in ${topic} builds on.`, concepts: ["first principles", "essential building blocks", "foundational examples", "prerequisite skills"] },
    { tier: 2, title: `Core methods in ${topic}`, summary: `The techniques practitioners actually use day to day.`, concepts: ["standard techniques", "tools of the trade", "process and workflow", "quality checks"] },
    { tier: 2, title: `Working through real problems`, summary: `Applying ${topic} to situations that don't come with instructions.`, concepts: ["problem analysis", "choosing an approach", "handling edge cases", "iterating on solutions"] },
    { tier: 3, title: `Advanced ${topic}`, summary: `The depth that separates competence from mastery.`, concepts: ["advanced techniques", "tradeoffs and judgement", "expert heuristics", "known limitations"] },
    { tier: 3, title: `Consolidation and independent practice`, summary: `Making ${topic} durable — retrieval, teaching it back, and building something real.`, concepts: ["spaced retrieval", "self-explanation", "building a project", "planning next steps"] },
  ];
}

// ---------------------------------------------------------------------------
// Intake interpretation
// ---------------------------------------------------------------------------

function detectDomain(text: string): Domain | null {
  const t = text.toLowerCase();
  let best: { domain: Domain; score: number } | null = null;
  for (const domain of DOMAINS) {
    let score = 0;
    for (const kw of domain.keywords) {
      // Word-boundary match so "go" doesn't fire inside "goal".
      if (new RegExp(`\\b${kw.replace(/[+]/g, "\\+")}\\b`).test(t)) {
        score += kw.includes(" ") ? 3 : 2;
      }
    }
    if (score > 0 && (!best || score > best.score)) best = { domain, score };
  }
  return best?.domain ?? null;
}

/** Pull a readable topic name out of free text for the generic path. */
function extractTopic(intake: LearnerIntake): string {
  const raw = (intake.subject || intake.goal || "your subject").trim();
  let cleaned = raw
    .replace(/^(i\s+want\s+to\s+learn|i'd\s+like\s+to\s+learn|i\s+want\s+to|learn(ing)?|teach\s+me|study|master|about|help\s+me\s+with)\s+/i, "")
    .replace(/[.!?]+$/, "")
    .trim();
  // Drop the purpose clause: "Python so I can automate reports" -> "Python".
  cleaned = cleaned.split(
    /\s+(?:so\s+(?:that\s+)?i|so\s+i|because|in\s+order\s+to|to\s+be\s+able|for\s+(?:my|work|travel|fun|school|university|college)|as\s+a)\b/i,
  )[0];
  const short = cleaned.split(/[,;\n]/)[0].split(/\s+/).slice(0, 4).join(" ").trim();
  return (short || "your subject").toLowerCase();
}

function levelTiers(level = ""): Array<1 | 2 | 3> {
  const l = level.toLowerCase();
  if (/advanc|expert|senior/.test(l)) return [2, 3];
  if (/intermediate|some|familiar|refresh/.test(l)) return [1, 2, 3];
  return [1, 2, 3]; // beginner and unspecified get the full arc
}

/** Approximate how many modules the learner's timeframe supports. */
function targetStepCount(duration = ""): number {
  const d = duration.toLowerCase();
  const num = parseInt(d.replace(/[^0-9]/g, ""), 10);
  if (!Number.isNaN(num)) {
    if (/day/.test(d)) return clamp(Math.max(3, Math.round(num / 2)), 3, 12);
    if (/week/.test(d)) return clamp(num, 3, 12);
    if (/month/.test(d)) return clamp(num * 3, 4, 12);
    if (/hour/.test(d)) return clamp(Math.max(3, Math.round(num / 3)), 3, 8);
  }
  return 6;
}

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

/** Session length in minutes, tuned to how the learner says they focus. */
function sessionLength(style = ""): number {
  const s = style.toLowerCase();
  if (/short|adhd|distract|focus|small|micro|burst/.test(s)) return 15;
  if (/deep|long|immersive|intense/.test(s)) return 45;
  return 25;
}

// ---------------------------------------------------------------------------
// Generation
// ---------------------------------------------------------------------------

export interface EngineResult {
  steps: CurriculumStep[];
  domainLabel: string;
  topic: string;
}

export function buildCurriculum(intake: LearnerIntake): EngineResult {
  const searchText = [intake.goal, intake.subject, intake.level, intake.learningStyle]
    .filter(Boolean)
    .join(" ");
  const domain = detectDomain(searchText);
  const topic = extractTopic(intake);
  const phases = domain ? domain.phases : genericPhases(topic);

  const tiers = levelTiers(intake.level);
  let pool = phases.filter((p) => tiers.includes(p.tier));
  if (pool.length === 0) pool = phases;

  const want = targetStepCount(intake.duration);
  const chosen = fitToCount(pool, want);
  const minutes = sessionLength(intake.learningStyle);

  const steps: CurriculumStep[] = chosen.map((phase, i) => ({
    id: i + 1,
    title: phase.title,
    summary: phase.summary,
    concepts: phase.concepts,
    duration: minutes,
    completed: false,
    materials: 3 + (phase.concepts.length > 3 ? 1 : 0),
  }));

  return {
    steps,
    domainLabel: domain?.label ?? capitalise(topic),
    topic,
  };
}

/** Trim or extend a phase list to roughly the requested number of modules. */
function fitToCount(pool: Phase[], want: number): Phase[] {
  if (pool.length === want) return pool;
  if (pool.length > want) {
    // Keep the ends, drop evenly from the middle so the arc stays intact.
    const out: Phase[] = [];
    const stride = (pool.length - 1) / (want - 1);
    for (let i = 0; i < want; i++) out.push(pool[Math.round(i * stride)]);
    return dedupe(out);
  }
  // Longer timeframe: split the richest phases into focused halves.
  const out = [...pool];
  let i = 0;
  while (out.length < want && i < 40) {
    const idx = out.findIndex((p) => p.concepts.length > 2 && !p.title.includes("(part"));
    if (idx === -1) break;
    const p = out[idx];
    const mid = Math.ceil(p.concepts.length / 2);
    out.splice(
      idx,
      1,
      { ...p, title: `${p.title} (part 1)`, concepts: p.concepts.slice(0, mid) },
      { ...p, title: `${p.title} (part 2)`, concepts: p.concepts.slice(mid) },
    );
    i++;
  }
  return out.slice(0, want);
}

function dedupe(list: Phase[]): Phase[] {
  const seen = new Set<string>();
  return list.filter((p) => (seen.has(p.title) ? false : (seen.add(p.title), true)));
}

const capitalise = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

// ---------------------------------------------------------------------------
// Materials — real, working reference links (searches, not invented URLs)
// ---------------------------------------------------------------------------

const q = (s: string) => encodeURIComponent(s);

export function buildMaterials(step: CurriculumStep, topic: string): Material[] {
  const concepts = step.concepts ?? [];
  const subject = `${topic} ${step.title}`.trim();

  const out: Material[] = [
    {
      id: 1,
      type: "reference",
      title: `Wikipedia: ${capitalise(concepts[0] ?? topic)}`,
      description: `Encyclopedic overview of ${concepts[0] ?? topic} — good for getting the shape of the idea before the detail.`,
      url: `https://en.wikipedia.org/w/index.php?search=${q(concepts[0] ?? topic)}`,
      duration: "8 min read",
    },
    {
      id: 2,
      type: "video",
      title: `Video walkthrough: ${step.title}`,
      description: `Search results for video explanations of ${subject}. Pick one that matches your pace — visual walkthroughs help when text alone isn't landing.`,
      url: `https://www.youtube.com/results?search_query=${q(subject + " tutorial")}`,
      duration: "10–20 min watch",
    },
    {
      id: 3,
      type: "article",
      title: `Worked examples: ${concepts[1] ?? step.title}`,
      description: `Practical, example-led writing on ${concepts[1] ?? step.title}. Read one example fully before moving on.`,
      url: `https://duckduckgo.com/?q=${q(subject + " worked example tutorial")}`,
      duration: "12 min read",
    },
  ];

  if (concepts.length > 3) {
    out.push({
      id: 4,
      type: "reference",
      title: `Open course material: ${capitalise(topic)}`,
      description: `Free university and open-courseware material covering ${concepts.slice(2).join(", ")}.`,
      url: `https://www.google.com/search?q=${q(subject + " open courseware lecture notes")}`,
      duration: "Varies",
    });
  }

  return out;
}

// ---------------------------------------------------------------------------
// Practice questions — generated per concept, varied on every request
// ---------------------------------------------------------------------------

let questionCounter = 0;

type Template = (concept: string, step: CurriculumStep, topic: string) => {
  text: string;
  correct: string;
  distractors: string[];
  explanation: string;
};

const TEMPLATES: Template[] = [
  (concept, step) => ({
    text: `In "${step.title}", what is the main reason ${concept} matters?`,
    correct: `It underpins how the rest of ${step.title.toLowerCase()} fits together`,
    distractors: [
      `It is optional detail you can safely skip`,
      `It only applies in rare edge cases`,
      `It matters for exams but not in practice`,
    ],
    explanation: `${capitalise(concept)} is foundational to this module — the later material assumes you can reason with it, which is why it's introduced here rather than treated as an optional extra.`,
  }),
  (concept, _step, topic) => ({
    text: `You're applying ${topic} to a new problem and get stuck on ${concept}. What's the most effective next move?`,
    correct: `Work through a concrete example of ${concept} step by step, then return to the problem`,
    distractors: [
      `Re-read the definition several more times until it sticks`,
      `Skip ${concept} and hope later material clarifies it`,
      `Memorise the terminology without applying it`,
    ],
    explanation: `Retrieval and worked examples beat re-reading. Re-reading feels productive but produces weak recall; actively working an example forces you to use the idea, which is what makes it stick.`,
  }),
  (concept, step) => ({
    text: `Which statement about ${concept} is accurate?`,
    correct: `It is best understood by connecting it to what you already know from ${step.title.toLowerCase()}`,
    distractors: [
      `It stands alone and connects to nothing else in this subject`,
      `It can only be learned by rote memorisation`,
      `It is purely theoretical with no practical use`,
    ],
    explanation: `Knowledge is retained through connection, not isolation. Linking ${concept} to material you already understand gives your memory more routes back to it.`,
  }),
  (concept, _step) => ({
    text: `You've just finished studying ${concept}. What is the strongest way to check you actually understand it?`,
    correct: `Explain ${concept} out loud in your own words without looking at notes`,
    distractors: [
      `Highlight the relevant passage in your notes`,
      `Confirm the material felt familiar while reading`,
      `Re-watch the explanation a second time`,
    ],
    explanation: `This is the self-explanation effect: if you can teach ${concept} back without notes, you understand it. Familiarity while reading is a well-documented illusion of competence — it feels like knowing, but doesn't survive a blank page.`,
  }),
  (concept, _step, topic) => ({
    text: `How does ${concept} relate to the wider subject of ${topic}?`,
    correct: `It's one of the building blocks the rest of ${topic} is assembled from`,
    distractors: [
      `It's an unrelated tangent included for completeness`,
      `It replaces the need to understand other parts of ${topic}`,
      `It only becomes relevant at expert level`,
    ],
    explanation: `Each module here is sequenced deliberately. ${capitalise(concept)} appears at this point because later material depends on it — seeing that dependency is part of learning the subject's structure.`,
  }),
];

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function buildQuestion(
  step: CurriculumStep,
  topic: string,
): PracticeQuestion {
  const concepts = step.concepts?.length ? step.concepts : ["the core idea"];
  // Rotate through concepts and templates so consecutive questions differ.
  // Advance concept and template independently. TEMPLATES.length is prime (5)
  // and concept lists are shorter than that, so the two cycles are coprime:
  // every concept x template pairing appears before any of them repeats.
  const concept = concepts[questionCounter % concepts.length];
  const template = TEMPLATES[questionCounter % TEMPLATES.length];
  questionCounter++;

  const built = template(concept, step, topic);
  const letters = ["a", "b", "c", "d"];
  const texts = shuffle([built.correct, ...built.distractors.slice(0, 3)]);
  const options = texts.map((text, i) => ({ id: letters[i], text }));
  const correctAnswer = options.find((o) => o.text === built.correct)!.id;

  return {
    text: built.text,
    options,
    correctAnswer,
    explanation: built.explanation,
    concept,
  };
}
