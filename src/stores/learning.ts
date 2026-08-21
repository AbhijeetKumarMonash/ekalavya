import { defineStore } from "pinia";
import {
  generateCurriculum,
  type CurriculumStep,
  type LearnerIntake,
} from "@/services/neuralFortress";

interface PracticeStats {
  answered: number;
  correct: number;
}

interface LearningState {
  intake: LearnerIntake | null;
  curriculum: CurriculumStep[];
  domainLabel: string;
  topic: string;
  activeStep: number;
  loading: boolean;

  /** Focus sessions completed (one per finished timer). */
  sessionsCompleted: number;
  /** Total focused minutes accumulated. */
  minutesFocused: number;
  practice: PracticeStats;

  /** ISO dates (YYYY-MM-DD) on which the learner did something. */
  activeDays: string[];
  earnedBadges: string[];
}

const today = () => new Date().toISOString().slice(0, 10);

function daysBetween(a: string, b: string): number {
  return Math.round(
    (new Date(b).getTime() - new Date(a).getTime()) / 86_400_000,
  );
}

export const useLearningStore = defineStore("learning", {
  state: (): LearningState => ({
    intake: null,
    curriculum: [],
    domainLabel: "",
    topic: "",
    activeStep: 0,
    loading: false,
    sessionsCompleted: 0,
    minutesFocused: 0,
    practice: { answered: 0, correct: 0 },
    activeDays: [],
    earnedBadges: [],
  }),

  getters: {
    hasCurriculum: (s) => s.curriculum.length > 0,
    totalSteps: (s) => s.curriculum.length,
    completedSteps: (s) => s.curriculum.filter((x) => x.completed).length,
    progressPercent: (s) =>
      s.curriculum.length === 0
        ? 0
        : Math.round(
            (s.curriculum.filter((x) => x.completed).length / s.curriculum.length) * 100,
          ),
    currentStep: (s): CurriculumStep | null => s.curriculum[s.activeStep] ?? null,

    /** Consecutive days of activity, counting back from today. */
    streakDays: (s) => {
      if (s.activeDays.length === 0) return 0;
      const days = [...new Set(s.activeDays)].sort().reverse();
      const t = today();
      // Streak is only live if the learner was active today or yesterday.
      if (daysBetween(days[0], t) > 1) return 0;
      let streak = 1;
      for (let i = 1; i < days.length; i++) {
        if (daysBetween(days[i], days[i - 1]) === 1) streak++;
        else break;
      }
      return streak;
    },

    accuracy: (s) =>
      s.practice.answered === 0
        ? 0
        : Math.round((s.practice.correct / s.practice.answered) * 100),

    badges: (s) => s.earnedBadges.length,

    /** Next unfinished module, for "continue where you left off". */
    nextIncompleteIndex: (s) => {
      const i = s.curriculum.findIndex((x) => !x.completed);
      return i === -1 ? s.curriculum.length - 1 : i;
    },
  },

  actions: {
    async buildCurriculum(intake: LearnerIntake) {
      this.loading = true;
      this.intake = intake;
      try {
        const result = await generateCurriculum(intake);
        this.curriculum = result.steps;
        this.domainLabel = result.domainLabel;
        this.topic = result.topic;
        this.activeStep = 0;
        // Reset progress — this is a new plan.
        this.sessionsCompleted = 0;
        this.minutesFocused = 0;
        this.practice = { answered: 0, correct: 0 };
        this.earnedBadges = [];
        this.markActiveToday();
        this.award("started");
      } finally {
        this.loading = false;
      }
    },

    /** Only used if someone deep-links to a page with no plan yet. */
    async ensureCurriculum() {
      if (this.curriculum.length === 0) {
        await this.buildCurriculum(
          this.intake ?? { goal: "General study skills", subject: "learning how to learn" },
        );
      }
    },

    clearPlan() {
      this.curriculum = [];
      this.intake = null;
      this.domainLabel = "";
      this.topic = "";
      this.activeStep = 0;
    },

    setActiveStep(index: number) {
      if (index >= 0 && index < this.curriculum.length) this.activeStep = index;
    },

    goToNextIncomplete() {
      this.activeStep = this.nextIncompleteIndex;
    },

    toggleStepComplete(id: number) {
      const step = this.curriculum.find((s) => s.id === id);
      if (!step) return;
      step.completed = !step.completed;
      if (step.completed) {
        this.markActiveToday();
        if (this.completedSteps === 1) this.award("first-module");
        if (this.progressPercent >= 50) this.award("halfway");
        if (this.progressPercent === 100) this.award("finished");
      }
    },

    /** Called when a focus timer runs to completion. */
    recordSession(minutes: number) {
      this.sessionsCompleted++;
      this.minutesFocused += minutes;
      this.markActiveToday();
      if (this.sessionsCompleted === 1) this.award("first-session");
      if (this.sessionsCompleted >= 5) this.award("five-sessions");
      if (this.minutesFocused >= 120) this.award("two-hours");
    },

    recordAnswer(correct: boolean) {
      this.practice.answered++;
      if (correct) this.practice.correct++;
      this.markActiveToday();
      if (this.practice.correct >= 10) this.award("ten-correct");
      if (this.practice.answered >= 5 && this.accuracy >= 80) this.award("sharp");
    },

    markActiveToday() {
      const t = today();
      if (!this.activeDays.includes(t)) this.activeDays.push(t);
      if (this.streakDays >= 3) this.award("streak-3");
      if (this.streakDays >= 7) this.award("streak-7");
    },

    award(id: string) {
      if (!this.earnedBadges.includes(id)) this.earnedBadges.push(id);
    },
  },
});

/** Badge metadata, kept next to the store so views stay declarative. */
export const BADGES: Record<string, { label: string; description: string }> = {
  started: { label: "First steps", description: "Created your first learning plan" },
  "first-session": { label: "Focused", description: "Completed a focus session" },
  "five-sessions": { label: "In the habit", description: "Completed five focus sessions" },
  "two-hours": { label: "Deep work", description: "Two hours of focused study" },
  "first-module": { label: "Module one", description: "Finished your first module" },
  halfway: { label: "Halfway", description: "Reached 50% of your plan" },
  finished: { label: "Course complete", description: "Finished every module" },
  "ten-correct": { label: "Ten right", description: "Answered ten questions correctly" },
  sharp: { label: "Sharp", description: "80%+ accuracy over five questions" },
  "streak-3": { label: "Three-day streak", description: "Studied three days running" },
  "streak-7": { label: "Week-long streak", description: "Studied seven days running" },
};
