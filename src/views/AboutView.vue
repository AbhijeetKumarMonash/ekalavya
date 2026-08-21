<script setup lang="ts">
import { useRouter } from "vue-router";
import { ArrowRight } from "lucide-vue-next";
import AppButton from "@/components/AppButton.vue";
import AppCard from "@/components/AppCard.vue";
import { brand } from "@/config/brand";

const router = useRouter();

const contrast = [
  { drona: "Teaches only the ‘worthy’", ekalavya: "Learning that refuses to be denied" },
  { drona: "Protects one favourite pupil", ekalavya: "Mastery earned by anyone, on their terms" },
  { drona: "One rigid mould for all", ekalavya: "Self-directed, learner-shaped paths" },
  { drona: "Withholds — and even takes skill away", ekalavya: "Builds skill from nothing" },
];

const timeline = [
  { when: "Earlier", what: "Neural Fortress — an advanced RAG engine — is built as its own project." },
  { when: "Earlier", what: "‘Dronacharya’, an AI-learning prototype, is built as a separate React app." },
  { when: "September 2025", what: "The two projects join: the learning experience becomes the front door, Neural Fortress the brain." },
  { when: "Now", what: "The platform is rebuilt in Vue and renamed Ekalavya — running standalone, ready for the brain to connect." },
];
</script>

<template>
  <div class="min-h-screen gradient-calm px-4 py-12">
    <div class="container mx-auto max-w-3xl space-y-12">
      <header class="animate-fade-in text-center">
        <h1 class="mb-4 text-balance">Why {{ brand.name }}?</h1>
        <p class="mx-auto max-w-2xl text-xl text-muted-foreground">
          This project began as <em>Dronacharya</em>. We renamed it — on purpose.
        </p>
      </header>

      <AppCard padding="p-8" class="animate-slide-up">
        <h2 class="mb-4 text-2xl">The old story</h2>
        <p class="text-muted-foreground">
          In the Mahabharata, Dronacharya was a master teacher — and a gatekeeper.
          He turned away Ekalavya, a self-taught tribal boy, because of his birth.
          Ekalavya learned archery anyway, practising before a clay likeness of the
          teacher who had rejected him, and became a master. To protect his
          favourite pupil, Drona then demanded Ekalavya's thumb as the ‘teacher's
          fee’ — taking away the very skill he had refused to nurture.
        </p>
      </AppCard>

      <section class="animate-slide-up">
        <h2 class="mb-6 text-center text-2xl">Two names, two philosophies</h2>
        <AppCard padding="p-2">
          <div class="grid grid-cols-2 divide-x divide-border">
            <div class="p-4 text-center text-sm font-semibold text-muted-foreground">Dronacharya</div>
            <div class="p-4 text-center text-sm font-semibold text-primary">Ekalavya</div>
          </div>
          <div
            v-for="(row, i) in contrast"
            :key="i"
            class="grid grid-cols-2 divide-x divide-border border-t border-border"
          >
            <div class="p-4 text-sm text-muted-foreground">{{ row.drona }}</div>
            <div class="p-4 text-sm">{{ row.ekalavya }}</div>
          </div>
        </AppCard>
      </section>

      <AppCard padding="p-8" class="animate-slide-up border-2 border-primary/20">
        <h2 class="mb-4 text-2xl">The step above the myth</h2>
        <p class="text-muted-foreground">
          Ekalavya had only a clay idol and sheer will — and it cost him his thumb.
          This platform exists to give every self-directed learner the patient,
          personalized, non-judgemental guide he never had. Where Drona excluded,
          {{ brand.name }} includes — pacing and accessibility are learner-controlled.
          And once Neural Fortress is connected, the platform becomes the genuinely
          knowledgeable teacher the boy was denied. Same spirit as the legend, none
          of the tragedy.
        </p>
      </AppCard>

      <section class="animate-slide-up">
        <h2 class="mb-6 text-center text-2xl">How the projects joined</h2>
        <div class="space-y-4">
          <div v-for="(t, i) in timeline" :key="i" class="flex gap-4">
            <div class="w-32 flex-shrink-0 pt-1 text-right text-sm font-semibold text-primary">
              {{ t.when }}
            </div>
            <div class="relative flex-1 border-l-2 border-border pl-4 pb-2">
              <span class="absolute -left-[7px] top-1.5 h-3 w-3 rounded-full bg-primary" />
              <p class="text-muted-foreground">{{ t.what }}</p>
            </div>
          </div>
        </div>
      </section>

      <div class="text-center">
        <AppButton size="lg" class="px-8" @click="router.push('/upload')">
          Start learning <ArrowRight class="ml-2 h-5 w-5" />
        </AppButton>
      </div>
    </div>
  </div>
</template>
