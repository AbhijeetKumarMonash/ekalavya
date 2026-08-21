<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import { ArrowLeft, Check, X, RefreshCw, BookOpen } from "lucide-vue-next";
import AppCard from "@/components/AppCard.vue";
import AppButton from "@/components/AppButton.vue";
import { getPracticeQuestion, type PracticeQuestion } from "@/services/neuralFortress";
import { useLearningStore } from "@/stores/learning";

const router = useRouter();
const store = useLearningStore();

const question = ref<PracticeQuestion | null>(null);
const selected = ref("");
const answered = ref(false);
const loading = ref(true);

const isCorrect = computed(
  () => !!question.value && selected.value === question.value.correctAnswer,
);

async function load() {
  loading.value = true;
  await store.ensureCurriculum();
  const step = store.currentStep;
  if (step) question.value = await getPracticeQuestion(step, store.topic);
  selected.value = "";
  answered.value = false;
  loading.value = false;
}

function submit() {
  if (!selected.value || answered.value) return;
  answered.value = true;
  store.recordAnswer(isCorrect.value);
}

/** Visual state per option — always paired with an icon, never colour alone. */
function optionState(id: string): "correct" | "wrong" | "chosen" | "idle" {
  if (!answered.value) return selected.value === id ? "chosen" : "idle";
  if (id === question.value?.correctAnswer) return "correct";
  if (id === selected.value) return "wrong";
  return "idle";
}

const optionClass: Record<string, string> = {
  correct: "border-accent bg-accent-soft",
  wrong: "border-destructive bg-destructive-soft",
  chosen: "border-primary bg-primary-soft",
  idle: "border-border hover:border-primary/50 hover:bg-muted/60",
};

onMounted(load);
</script>

<template>
  <div class="min-h-screen gradient-calm px-4 py-8">
    <div class="container mx-auto max-w-2xl">
      <AppButton variant="ghost" class="mb-6" @click="router.push('/curriculum')">
        <ArrowLeft class="mr-2 h-4 w-4" /> Back to plan
      </AppButton>

      <header class="mb-6">
        <p class="mb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Practice · Module {{ store.activeStep + 1 }}
        </p>
        <h1 class="text-3xl">{{ store.currentStep?.title ?? "Practice" }}</h1>
      </header>

      <!-- Running score -->
      <div class="mb-6 flex items-center gap-4 rounded-xl border border-border bg-card px-4 py-3 text-sm">
        <span><strong class="tabular-nums">{{ store.practice.correct }}</strong>
          <span class="text-muted-foreground"> correct</span></span>
        <span class="text-border">|</span>
        <span><strong class="tabular-nums">{{ store.practice.answered }}</strong>
          <span class="text-muted-foreground"> answered</span></span>
        <span class="text-border">|</span>
        <span><strong class="tabular-nums">{{ store.accuracy }}%</strong>
          <span class="text-muted-foreground"> accuracy</span></span>
      </div>

      <p v-if="loading" class="text-muted-foreground">Preparing a question…</p>

      <AppCard v-else-if="question" class="p-6">
        <p v-if="question.concept" class="mb-3 inline-block rounded-full bg-primary-soft px-3 py-1 text-xs font-medium text-primary">
          Testing: {{ question.concept }}
        </p>

        <h2 class="mb-6 text-xl font-semibold leading-snug">{{ question.text }}</h2>

        <fieldset class="space-y-3" :disabled="answered">
          <legend class="sr-only">Choose an answer</legend>
          <label
            v-for="opt in question.options"
            :key="opt.id"
            class="flex cursor-pointer items-start gap-3 rounded-xl border-2 p-4 transition-colors"
            :class="optionClass[optionState(opt.id)]"
          >
            <input
              v-model="selected"
              type="radio"
              name="answer"
              :value="opt.id"
              class="mt-1 h-4 w-4 flex-shrink-0 accent-[hsl(var(--primary))]"
            />
            <span class="flex-1 text-[0.975rem] leading-relaxed">{{ opt.text }}</span>
            <Check v-if="optionState(opt.id) === 'correct'" class="mt-0.5 h-5 w-5 flex-shrink-0 text-accent" />
            <X v-else-if="optionState(opt.id) === 'wrong'" class="mt-0.5 h-5 w-5 flex-shrink-0 text-destructive" />
          </label>
        </fieldset>

        <AppButton v-if="!answered" class="mt-6 w-full" size="lg" :disabled="!selected" @click="submit">
          Check answer
        </AppButton>

        <div v-else class="mt-6">
          <div
            class="rounded-xl border-2 p-4"
            :class="isCorrect ? 'border-accent bg-accent-soft' : 'border-destructive bg-destructive-soft'"
          >
            <p class="mb-2 flex items-center gap-2 font-semibold">
              <component :is="isCorrect ? Check : X" class="h-5 w-5" />
              {{ isCorrect ? "Correct" : "Not this time" }}
            </p>
            <p class="text-sm leading-relaxed">{{ question.explanation }}</p>
          </div>

          <div class="mt-4 flex flex-wrap gap-3">
            <AppButton class="flex-1" @click="load">
              <RefreshCw class="mr-2 h-4 w-4" /> Next question
            </AppButton>
            <AppButton variant="outline" @click="router.push('/materials')">
              <BookOpen class="mr-2 h-4 w-4" /> Review materials
            </AppButton>
          </div>
        </div>
      </AppCard>
    </div>
  </div>
</template>
