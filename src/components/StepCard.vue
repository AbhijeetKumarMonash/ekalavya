<script setup lang="ts">
import { computed, onUnmounted, ref, watch } from "vue";
import { Clock, Play, Pause, RotateCcw, Check, BookOpen, Lightbulb, ChevronDown } from "lucide-vue-next";
import AppCard from "@/components/AppCard.vue";
import AppButton from "@/components/AppButton.vue";
import type { CurriculumStep } from "@/services/neuralFortress";

const props = defineProps<{
  step: CurriculumStep;
  index: number;
  isActive: boolean;
}>();

const emit = defineEmits<{
  activate: [];
  viewMaterials: [];
  practice: [];
  toggleComplete: [id: number];
  sessionDone: [minutes: number];
}>();

const timeLeft = ref(props.step.duration * 60);
const running = ref(false);
let interval: ReturnType<typeof setInterval> | null = null;

const mm = computed(() => String(Math.floor(timeLeft.value / 60)).padStart(2, "0"));
const ss = computed(() => String(timeLeft.value % 60).padStart(2, "0"));
const elapsedPct = computed(() => {
  const total = props.step.duration * 60;
  return total === 0 ? 0 : ((total - timeLeft.value) / total) * 100;
});

function stop() {
  running.value = false;
  if (interval) { clearInterval(interval); interval = null; }
}

function tick() {
  if (timeLeft.value > 1) {
    timeLeft.value -= 1;
  } else {
    timeLeft.value = 0;
    stop();
    emit("sessionDone", props.step.duration);
  }
}

function toggle() {
  if (running.value) { stop(); return; }
  if (timeLeft.value === 0) timeLeft.value = props.step.duration * 60;
  running.value = true;
  interval = setInterval(tick, 1000);
}

function reset() {
  stop();
  timeLeft.value = props.step.duration * 60;
}

watch(() => props.isActive, (a) => { if (!a) stop(); });
watch(() => props.step.duration, reset);
onUnmounted(stop);
</script>

<template>
  <AppCard
    :class="[
      'overflow-hidden transition-all',
      isActive ? 'border-2 border-primary shadow-soft' : 'border border-border hover:border-primary/40',
      step.completed && !isActive ? 'opacity-75' : '',
    ]"
  >
    <!-- Header row: always visible, click to open -->
    <div class="flex items-start gap-4 p-5">
      <!-- Completion toggle -->
      <button
        type="button"
        class="focus-ring mt-0.5 flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full border-2 transition-colors"
        :class="step.completed
          ? 'border-accent bg-accent text-accent-foreground'
          : 'border-muted-foreground/40 hover:border-accent'"
        :aria-pressed="step.completed"
        :aria-label="step.completed ? `Mark ${step.title} as not done` : `Mark ${step.title} as done`"
        @click.stop="emit('toggleComplete', step.id)"
      >
        <Check v-if="step.completed" class="h-4 w-4" />
      </button>

      <button
        type="button"
        class="focus-ring min-w-0 flex-1 text-left"
        :aria-expanded="isActive"
        @click="emit('activate')"
      >
        <div class="flex items-center gap-2">
          <span class="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Module {{ index + 1 }}
          </span>
          <span
            v-if="step.completed"
            class="rounded-full bg-accent-soft px-2 py-0.5 text-xs font-medium text-accent"
          >Done</span>
        </div>
        <h3 class="mt-1 text-lg font-semibold leading-snug">{{ step.title }}</h3>
        <p v-if="step.summary" class="mt-1 text-sm text-muted-foreground">{{ step.summary }}</p>
        <div class="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
          <span class="inline-flex items-center gap-1.5"><Clock class="h-4 w-4" />{{ step.duration }} min sessions</span>
          <span class="inline-flex items-center gap-1.5"><BookOpen class="h-4 w-4" />{{ step.materials }} resources</span>
        </div>
      </button>

      <ChevronDown
        class="mt-1 h-5 w-5 flex-shrink-0 text-muted-foreground transition-transform"
        :class="isActive ? 'rotate-180' : ''"
      />
    </div>

    <!-- Expanded panel -->
    <div v-if="isActive" class="border-t border-border bg-muted/40 p-5">
      <!-- What you'll learn -->
      <div v-if="step.concepts?.length" class="mb-5">
        <p class="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          What you'll cover
        </p>
        <ul class="flex flex-wrap gap-2">
          <li
            v-for="c in step.concepts"
            :key="c"
            class="rounded-full bg-primary-soft px-3 py-1 text-sm text-primary"
          >{{ c }}</li>
        </ul>
      </div>

      <!-- Focus timer -->
      <div class="mb-5 rounded-xl border border-border bg-card p-5">
        <div class="mb-3 flex items-baseline justify-between">
          <p class="text-sm font-medium text-muted-foreground">Focus timer</p>
          <p v-if="running" class="text-sm text-accent">Running</p>
        </div>

        <div class="mb-4 text-center">
          <div class="font-mono text-5xl font-bold tabular-nums tracking-tight" aria-live="polite">
            {{ mm }}:{{ ss }}
          </div>
        </div>

        <!-- Visual progress of the session -->
        <div class="mb-4 h-1.5 w-full overflow-hidden rounded-full bg-progress-empty">
          <div class="h-full rounded-full bg-progress-fill transition-all" :style="{ width: elapsedPct + '%' }" />
        </div>

        <div class="flex justify-center gap-3">
          <AppButton class="min-w-32" @click="toggle">
            <component :is="running ? Pause : Play" class="mr-2 h-4 w-4" />
            {{ running ? "Pause" : timeLeft === 0 ? "Start again" : "Start" }}
          </AppButton>
          <AppButton variant="outline" @click="reset">
            <RotateCcw class="mr-2 h-4 w-4" /> Reset
          </AppButton>
        </div>
      </div>

      <div class="grid gap-3 sm:grid-cols-2">
        <AppButton variant="outline" class="w-full" @click="emit('viewMaterials')">
          <BookOpen class="mr-2 h-4 w-4" /> Study materials
        </AppButton>
        <AppButton variant="outline" class="w-full" @click="emit('practice')">
          <Lightbulb class="mr-2 h-4 w-4" /> Practise this
        </AppButton>
      </div>
    </div>
  </AppCard>
</template>
