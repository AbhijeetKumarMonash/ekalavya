<script setup lang="ts">
import { useRouter } from "vue-router";
import { ArrowRight, Brain, Target, Zap, Trophy } from "lucide-vue-next";
import AppButton from "@/components/AppButton.vue";
import { brand } from "@/config/brand";
import { useLearningStore } from "@/stores/learning";

const router = useRouter();
const store = useLearningStore();

const features = [
  {
    icon: Brain,
    title: "Built for every mind",
    description:
      "Large fonts, calm colors, and a distraction-free layout keep focus easy — whatever your learning style.",
  },
  {
    icon: Target,
    title: "Personalized path",
    description:
      "Your syllabus becomes a custom, step-by-step curriculum tuned to how you learn best.",
  },
  {
    icon: Trophy,
    title: "Gamified progress",
    description:
      "Earn badges, keep streaks, and celebrate every milestone along the way.",
  },
];

const steps = [
  {
    number: "1",
    title: "Add what you want to learn",
    description:
      "Drop in a PDF syllabus or just describe your goal. We turn it into a plan.",
  },
  {
    number: "2",
    title: "Get your personalized path",
    description:
      "A focused, step-by-step curriculum with Pomodoro timers and curated materials.",
  },
  {
    number: "3",
    title: "Learn and practice",
    description:
      "Study with focus, practice with unlimited questions, and track your mastery.",
  },
];
</script>

<template>
  <div class="min-h-screen gradient-calm">
    <!-- Hero -->
    <section class="container mx-auto px-4 py-16 md:py-24">
      <div class="mx-auto max-w-4xl animate-fade-in space-y-8 text-center">
        <div
          class="mb-4 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm font-medium text-primary"
        >
          <Zap class="h-4 w-4" />
          <span>Self-paced learning for every kind of mind</span>
        </div>

        <h1 class="text-balance">
          Break the cycle of
          <span class="text-primary">half-baked learning</span>
        </h1>

        <p class="mx-auto max-w-2xl text-balance text-xl text-muted-foreground md:text-2xl">
          {{ brand.description }}
        </p>

        <div class="flex flex-col justify-center gap-3 pt-6 sm:flex-row">
          <AppButton
            v-if="store.hasCurriculum"
            size="lg"
            class="glow-on-hover px-8"
            @click="router.push('/curriculum')"
          >
            Continue {{ store.domainLabel }} <ArrowRight class="ml-2 h-5 w-5" />
          </AppButton>
          <AppButton size="lg" :variant="store.hasCurriculum ? 'outline' : 'default'" class="px-8" @click="router.push('/upload')">
            {{ store.hasCurriculum ? "Start a new plan" : "Build my learning plan" }}
            <ArrowRight v-if="!store.hasCurriculum" class="ml-2 h-5 w-5" />
          </AppButton>
          <AppButton size="lg" variant="ghost" class="px-8" @click="router.push('/about')">
            Why Ekalavya
          </AppButton>
        </div>
      </div>
    </section>

    <!-- Features -->
    <section class="container mx-auto px-4 py-16">
      <div class="mx-auto grid max-w-5xl gap-8 md:grid-cols-3">
        <div
          v-for="f in features"
          :key="f.title"
          class="hover-lift rounded-2xl border border-border bg-card p-6 shadow-card"
        >
          <div
            class="mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-primary-soft text-primary"
          >
            <component :is="f.icon" class="h-8 w-8" />
          </div>
          <h3 class="mb-2 text-xl">{{ f.title }}</h3>
          <p class="text-muted-foreground">{{ f.description }}</p>
        </div>
      </div>
    </section>

    <!-- How it works -->
    <section class="container mx-auto px-4 py-16">
      <div class="mx-auto max-w-3xl">
        <h2 class="mb-12 text-balance text-center">How it works</h2>
        <div class="space-y-6">
          <div v-for="s in steps" :key="s.number" class="group flex items-start gap-6">
            <div
              class="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-primary text-xl font-semibold text-primary-foreground transition-transform group-hover:scale-110"
            >
              {{ s.number }}
            </div>
            <div class="flex-1 pt-1">
              <h3 class="mb-2 text-xl">{{ s.title }}</h3>
              <p class="text-muted-foreground">{{ s.description }}</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- CTA -->
    <section class="container mx-auto mb-16 px-4 py-16">
      <div
        class="hover-lift mx-auto max-w-2xl rounded-3xl border-2 border-primary/20 bg-card p-8 text-center shadow-lg md:p-12"
      >
        <h2 class="mb-4 text-balance">Ready to master your subject?</h2>
        <p class="mb-8 text-lg text-muted-foreground">
          Learn at your own pace, in a way that finally fits how you think.
        </p>
        <AppButton size="lg" class="gradient-primary px-10 py-6 text-lg" @click="router.push('/upload')">
          Get started free <ArrowRight class="ml-2 h-5 w-5" />
        </AppButton>
      </div>
    </section>
  </div>
</template>
