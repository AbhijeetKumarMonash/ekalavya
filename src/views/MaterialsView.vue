<script setup lang="ts">
import { onMounted, ref, watch } from "vue";
import { useRouter } from "vue-router";
import { ExternalLink, FileText, Video, BookOpen, ArrowLeft, Lightbulb } from "lucide-vue-next";
import AppCard from "@/components/AppCard.vue";
import AppButton from "@/components/AppButton.vue";
import { getMaterials, type Material } from "@/services/neuralFortress";
import { useLearningStore } from "@/stores/learning";

const router = useRouter();
const store = useLearningStore();
const materials = ref<Material[]>([]);
const loading = ref(true);

const iconFor = (t: Material["type"]) =>
  t === "video" ? Video : t === "reference" ? BookOpen : FileText;

const labelFor = (t: Material["type"]) =>
  t === "video" ? "Video" : t === "reference" ? "Reference" : "Article";

async function load() {
  loading.value = true;
  await store.ensureCurriculum();
  const step = store.currentStep;
  if (step) materials.value = await getMaterials(step, store.topic);
  loading.value = false;
}

onMounted(load);
watch(() => store.activeStep, load);
</script>

<template>
  <div class="min-h-screen gradient-calm px-4 py-8">
    <div class="container mx-auto max-w-3xl">
      <AppButton variant="ghost" class="mb-6" @click="router.push('/curriculum')">
        <ArrowLeft class="mr-2 h-4 w-4" /> Back to plan
      </AppButton>

      <header class="mb-8">
        <p class="mb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Module {{ store.activeStep + 1 }} resources
        </p>
        <h1 class="mb-2 text-3xl">{{ store.currentStep?.title ?? "Study materials" }}</h1>
        <p class="text-muted-foreground">
          {{ store.currentStep?.summary ?? "Resources for this module." }}
        </p>
      </header>

      <p v-if="loading" class="text-muted-foreground">Finding resources…</p>

      <div v-else class="space-y-3">
        <AppCard v-for="m in materials" :key="m.id" class="hover-lift">
          <a
            :href="m.url"
            target="_blank"
            rel="noopener noreferrer"
            class="focus-ring flex items-start gap-4 rounded-[inherit] p-5"
          >
            <div
              class="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary"
            >
              <component :is="iconFor(m.type)" class="h-5 w-5" />
            </div>
            <div class="min-w-0 flex-1">
              <div class="mb-1 flex flex-wrap items-center gap-2">
                <span class="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                  {{ labelFor(m.type) }}
                </span>
                <span class="text-xs text-muted-foreground">{{ m.duration }}</span>
              </div>
              <h3 class="text-base font-semibold leading-snug">{{ m.title }}</h3>
              <p class="mt-1 text-sm text-muted-foreground">{{ m.description }}</p>
            </div>
            <ExternalLink class="mt-1 h-4 w-4 flex-shrink-0 text-muted-foreground" />
          </a>
        </AppCard>
      </div>

      <div class="mt-8 flex flex-wrap justify-center gap-3">
        <AppButton @click="router.push('/practice')">
          <Lightbulb class="mr-2 h-4 w-4" /> Practise this module
        </AppButton>
        <AppButton variant="outline" @click="router.push('/curriculum')">Back to plan</AppButton>
      </div>
    </div>
  </div>
</template>
