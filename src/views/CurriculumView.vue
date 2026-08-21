<script setup lang="ts">
import { onMounted } from "vue";
import { useRouter, RouterLink } from "vue-router";
import { Flame, Award, Target, Clock } from "lucide-vue-next";
import AppProgress from "@/components/AppProgress.vue";
import AppButton from "@/components/AppButton.vue";
import StepCard from "@/components/StepCard.vue";
import { useLearningStore } from "@/stores/learning";
import { useToast } from "@/composables/useToast";

const router = useRouter();
const store = useLearningStore();
const { toast } = useToast();

onMounted(() => store.ensureCurriculum());

function onSessionDone(minutes: number) {
  store.recordSession(minutes);
  toast({
    title: "Focus session complete",
    description: `${minutes} minutes logged. Take a short break before the next one.`,
  });
}

function onToggle(id: number) {
  const wasComplete = store.curriculum.find((s) => s.id === id)?.completed;
  store.toggleStepComplete(id);
  if (!wasComplete) {
    toast({
      title: "Module marked done",
      description:
        store.progressPercent === 100
          ? "That's the whole plan finished. Well done."
          : `${store.progressPercent}% of your plan complete.`,
    });
  }
}
</script>

<template>
  <div class="min-h-screen gradient-calm">
    <!-- Progress header -->
    <div class="sticky top-0 z-20 border-b border-border bg-card/95 backdrop-blur">
      <div class="container mx-auto px-4 py-4">
        <div class="mb-3 flex flex-wrap items-baseline justify-between gap-3">
          <div class="min-w-0">
            <p class="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Your plan
            </p>
            <h2 class="truncate text-xl font-semibold md:text-2xl">
              {{ store.domainLabel || "Learning journey" }}
            </h2>
          </div>
          <div class="flex items-center gap-5 text-sm">
            <span class="inline-flex items-center gap-1.5" :title="`${store.streakDays} day streak`">
              <Flame class="h-4 w-4 text-peach" />
              <strong>{{ store.streakDays }}</strong>
              <span class="text-muted-foreground">day streak</span>
            </span>
            <RouterLink to="/dashboard" class="focus-ring inline-flex items-center gap-1.5 rounded hover:text-primary">
              <Award class="h-4 w-4 text-peach" />
              <strong>{{ store.badges }}</strong>
              <span class="text-muted-foreground">badges</span>
            </RouterLink>
          </div>
        </div>

        <div class="flex items-center gap-3">
          <AppProgress :value="store.progressPercent" class="flex-1" />
          <span class="whitespace-nowrap text-sm font-medium tabular-nums">
            {{ store.completedSteps }}/{{ store.totalSteps }}
          </span>
        </div>
      </div>
    </div>

    <div class="container mx-auto px-4 py-8">
      <div class="mx-auto max-w-3xl">
        <!-- Quick stats -->
        <div class="mb-6 grid grid-cols-3 gap-3">
          <div class="rounded-xl border border-border bg-card p-3 text-center">
            <Clock class="mx-auto mb-1 h-4 w-4 text-muted-foreground" />
            <p class="text-lg font-semibold tabular-nums">{{ store.minutesFocused }}</p>
            <p class="text-xs text-muted-foreground">minutes focused</p>
          </div>
          <div class="rounded-xl border border-border bg-card p-3 text-center">
            <Target class="mx-auto mb-1 h-4 w-4 text-muted-foreground" />
            <p class="text-lg font-semibold tabular-nums">{{ store.practice.answered }}</p>
            <p class="text-xs text-muted-foreground">questions tried</p>
          </div>
          <div class="rounded-xl border border-border bg-card p-3 text-center">
            <Award class="mx-auto mb-1 h-4 w-4 text-muted-foreground" />
            <p class="text-lg font-semibold tabular-nums">{{ store.accuracy }}%</p>
            <p class="text-xs text-muted-foreground">accuracy</p>
          </div>
        </div>

        <div class="mb-4 flex items-center justify-between">
          <p class="text-sm text-muted-foreground">
            Tap a module to open it. Tick the circle when you've finished one.
          </p>
          <AppButton variant="ghost" size="sm" @click="store.goToNextIncomplete()">
            Jump to next
          </AppButton>
        </div>

        <div class="space-y-3">
          <StepCard
            v-for="(step, index) in store.curriculum"
            :key="step.id"
            :step="step"
            :index="index"
            :is-active="store.activeStep === index"
            @activate="store.setActiveStep(store.activeStep === index ? -1 : index)"
            @view-materials="router.push('/materials')"
            @practice="router.push('/practice')"
            @toggle-complete="onToggle"
            @session-done="onSessionDone"
          />
        </div>

        <div class="mt-8 flex flex-wrap justify-center gap-3">
          <AppButton variant="outline" @click="router.push('/dashboard')">View progress</AppButton>
          <AppButton variant="ghost" @click="router.push('/upload')">Start a new plan</AppButton>
        </div>
      </div>
    </div>
  </div>
</template>
