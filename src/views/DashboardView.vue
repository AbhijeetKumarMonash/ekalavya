<script setup lang="ts">
import { onMounted } from "vue";
import { useRouter } from "vue-router";
import { ArrowLeft, Flame, Clock, Target, CheckCircle2, Lock } from "lucide-vue-next";
import AppCard from "@/components/AppCard.vue";
import AppButton from "@/components/AppButton.vue";
import AppProgress from "@/components/AppProgress.vue";
import { useLearningStore, BADGES } from "@/stores/learning";

const router = useRouter();
const store = useLearningStore();

onMounted(() => store.ensureCurriculum());

/** Last 14 days, oldest first, for the activity strip. */
function recentDays() {
  const out: { date: string; active: boolean; label: string }[] = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const iso = d.toISOString().slice(0, 10);
    out.push({
      date: iso,
      active: store.activeDays.includes(iso),
      label: d.toLocaleDateString(undefined, { weekday: "short", day: "numeric" }),
    });
  }
  return out;
}
</script>

<template>
  <div class="min-h-screen gradient-calm px-4 py-8">
    <div class="container mx-auto max-w-3xl">
      <AppButton variant="ghost" class="mb-6" @click="router.push('/curriculum')">
        <ArrowLeft class="mr-2 h-4 w-4" /> Back to plan
      </AppButton>

      <header class="mb-8">
        <h1 class="mb-2 text-3xl">Your progress</h1>
        <p class="text-muted-foreground">
          {{ store.domainLabel || "Your learning plan" }}
        </p>
      </header>

      <!-- Headline stats -->
      <div class="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <AppCard class="p-4 text-center">
          <Flame class="mx-auto mb-1.5 h-5 w-5 text-peach" />
          <p class="text-2xl font-semibold tabular-nums">{{ store.streakDays }}</p>
          <p class="text-xs text-muted-foreground">day streak</p>
        </AppCard>
        <AppCard class="p-4 text-center">
          <Clock class="mx-auto mb-1.5 h-5 w-5 text-primary" />
          <p class="text-2xl font-semibold tabular-nums">{{ store.minutesFocused }}</p>
          <p class="text-xs text-muted-foreground">minutes focused</p>
        </AppCard>
        <AppCard class="p-4 text-center">
          <Target class="mx-auto mb-1.5 h-5 w-5 text-accent" />
          <p class="text-2xl font-semibold tabular-nums">{{ store.accuracy }}%</p>
          <p class="text-xs text-muted-foreground">accuracy</p>
        </AppCard>
        <AppCard class="p-4 text-center">
          <CheckCircle2 class="mx-auto mb-1.5 h-5 w-5 text-accent" />
          <p class="text-2xl font-semibold tabular-nums">{{ store.completedSteps }}</p>
          <p class="text-xs text-muted-foreground">modules done</p>
        </AppCard>
      </div>

      <!-- Plan progress -->
      <AppCard class="mb-6 p-5">
        <div class="mb-3 flex items-baseline justify-between">
          <h2 class="text-lg font-semibold">Plan completion</h2>
          <span class="text-sm font-medium tabular-nums">{{ store.progressPercent }}%</span>
        </div>
        <AppProgress :value="store.progressPercent" class="mb-4" />
        <ul class="space-y-2">
          <li
            v-for="(s, i) in store.curriculum"
            :key="s.id"
            class="flex items-center gap-3 text-sm"
          >
            <span
              class="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full border-2"
              :class="s.completed ? 'border-accent bg-accent text-accent-foreground' : 'border-border'"
            >
              <CheckCircle2 v-if="s.completed" class="h-3 w-3" />
            </span>
            <span :class="s.completed ? 'text-muted-foreground line-through' : ''">
              {{ i + 1 }}. {{ s.title }}
            </span>
          </li>
        </ul>
      </AppCard>

      <!-- Activity -->
      <AppCard class="mb-6 p-5">
        <h2 class="mb-3 text-lg font-semibold">Last 14 days</h2>
        <div class="flex flex-wrap gap-1.5">
          <div
            v-for="d in recentDays()"
            :key="d.date"
            class="h-8 w-8 rounded-md border"
            :class="d.active ? 'border-accent bg-accent' : 'border-border bg-muted'"
            :title="`${d.label}${d.active ? ' — studied' : ''}`"
          />
        </div>
        <p class="mt-3 text-sm text-muted-foreground">
          Filled squares are days you studied. Consistency beats intensity.
        </p>
      </AppCard>

      <!-- Badges -->
      <AppCard class="p-5">
        <h2 class="mb-3 text-lg font-semibold">
          Badges <span class="text-sm font-normal text-muted-foreground">({{ store.badges }} of {{ Object.keys(BADGES).length }})</span>
        </h2>
        <div class="grid gap-2 sm:grid-cols-2">
          <div
            v-for="(meta, id) in BADGES"
            :key="id"
            class="flex items-start gap-3 rounded-xl border p-3"
            :class="store.earnedBadges.includes(id) ? 'border-peach bg-peach-soft' : 'border-border'"
          >
            <component
              :is="store.earnedBadges.includes(id) ? CheckCircle2 : Lock"
              class="mt-0.5 h-4 w-4 flex-shrink-0"
              :class="store.earnedBadges.includes(id) ? 'text-peach' : 'text-muted-foreground'"
            />
            <div class="min-w-0">
              <p class="text-sm font-medium">{{ meta.label }}</p>
              <p class="text-xs text-muted-foreground">{{ meta.description }}</p>
            </div>
          </div>
        </div>
      </AppCard>

      <div class="mt-8 text-center">
        <AppButton size="lg" @click="router.push('/curriculum')">Back to learning</AppButton>
      </div>
    </div>
  </div>
</template>
