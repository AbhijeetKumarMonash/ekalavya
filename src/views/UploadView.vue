<script setup lang="ts">
import { ref } from "vue";
import { useRouter } from "vue-router";
import { Upload as UploadIcon, FileText, Sparkles, ArrowLeft, Loader2 } from "lucide-vue-next";
import AppButton from "@/components/AppButton.vue";
import AppCard from "@/components/AppCard.vue";
import { useToast } from "@/composables/useToast";
import { useLearningStore } from "@/stores/learning";
import { parseSyllabus } from "@/services/neuralFortress";

const router = useRouter();
const { toast } = useToast();
const store = useLearningStore();

const mode = ref<"pdf" | "text" | null>(null);
const goal = ref("");
const subject = ref("");
const level = ref("");
const duration = ref("");
const style = ref("");
const error = ref("");
const fileInput = ref<HTMLInputElement | null>(null);
const dragging = ref(false);

const LEVELS = ["Beginner", "Some experience", "Intermediate", "Advanced"];
const DURATIONS = ["2 weeks", "4 weeks", "8 weeks", "3 months"];
const STYLES = ["Short bursts (15 min)", "Standard (25 min)", "Deep sessions (45 min)"];

async function build() {
  error.value = "";
  await store.buildCurriculum({
    goal: goal.value.trim(),
    subject: subject.value.trim() || goal.value.trim(),
    level: level.value,
    duration: duration.value,
    learningStyle: style.value,
  });
  toast({
    title: "Your plan is ready",
    description: `${store.totalSteps} modules built for ${store.domainLabel}.`,
  });
  router.push("/curriculum");
}

async function submitText() {
  if (goal.value.trim().length < 3) {
    error.value = "Tell us what you want to learn — a few words is enough.";
    return;
  }
  await build();
}

async function handleFile(file: File | undefined) {
  if (!file) return;
  if (!/\.(pdf|txt|md|docx?)$/i.test(file.name)) {
    error.value = "That file type isn't supported. Try a PDF, TXT, MD, or DOC file.";
    return;
  }
  const intake = await parseSyllabus(file);
  goal.value = intake.goal;
  subject.value = intake.subject ?? intake.goal;
  await build();
}

function onDrop(e: DragEvent) {
  dragging.value = false;
  handleFile(e.dataTransfer?.files?.[0]);
}
</script>

<template>
  <div class="min-h-screen gradient-calm px-4 py-12">
    <div class="container mx-auto max-w-2xl">
      <header class="mb-10 text-center">
        <h1 class="mb-3 text-balance">What do you want to learn?</h1>
        <p class="text-lg text-muted-foreground">
          Describe it in your own words, or upload a syllabus. We'll build the plan.
        </p>
      </header>

      <!-- Loading -->
      <AppCard v-if="store.loading" class="p-10 text-center">
        <Loader2 class="mx-auto mb-4 h-8 w-8 animate-spin text-primary" />
        <p class="font-medium">Building your plan…</p>
        <p class="mt-1 text-sm text-muted-foreground">Structuring modules and pacing.</p>
      </AppCard>

      <!-- Mode picker -->
      <div v-else-if="!mode" class="grid gap-4 sm:grid-cols-2">
        <button
          type="button"
          class="focus-ring group rounded-2xl border-2 border-border bg-card p-6 text-left transition-all hover-lift hover:border-primary"
          @click="mode = 'text'"
        >
          <div class="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-primary-soft text-primary">
            <FileText class="h-6 w-6" />
          </div>
          <h3 class="mb-1 text-lg font-semibold">Describe your goal</h3>
          <p class="text-sm text-muted-foreground">Type what you want to learn and how much time you have.</p>
        </button>

        <button
          type="button"
          class="focus-ring group rounded-2xl border-2 border-border bg-card p-6 text-left transition-all hover-lift hover:border-primary"
          @click="mode = 'pdf'"
        >
          <div class="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-primary-soft text-primary">
            <UploadIcon class="h-6 w-6" />
          </div>
          <h3 class="mb-1 text-lg font-semibold">Upload a syllabus</h3>
          <p class="text-sm text-muted-foreground">Have a course outline already? Start from that.</p>
        </button>
      </div>

      <!-- PDF -->
      <AppCard v-else-if="mode === 'pdf'" class="p-6">
        <AppButton variant="ghost" size="sm" class="mb-4" @click="mode = null; error = ''">
          <ArrowLeft class="mr-2 h-4 w-4" /> Back
        </AppButton>

        <div
          class="rounded-2xl border-2 border-dashed p-10 text-center transition-colors"
          :class="dragging ? 'border-primary bg-primary-soft' : 'border-border'"
          @dragover.prevent="dragging = true"
          @dragleave.prevent="dragging = false"
          @drop.prevent="onDrop"
        >
          <UploadIcon class="mx-auto mb-3 h-8 w-8 text-muted-foreground" />
          <p class="mb-1 font-medium">Drop your syllabus here</p>
          <p class="mb-4 text-sm text-muted-foreground">PDF, TXT, MD or DOC</p>
          <input
            ref="fileInput"
            type="file"
            accept=".pdf,.txt,.md,.doc,.docx"
            class="hidden"
            @change="handleFile(($event.target as HTMLInputElement).files?.[0])"
          />
          <AppButton @click="fileInput?.click()">Choose file</AppButton>
        </div>

        <p v-if="error" class="mt-4 text-sm text-destructive" role="alert">{{ error }}</p>

        <p class="mt-4 text-center text-sm text-muted-foreground">
          Prefer to type it out?
          <button type="button" class="focus-ring rounded font-medium text-primary underline" @click="mode = 'text'; error = ''">
            Describe your goal instead
          </button>
        </p>
      </AppCard>

      <!-- Text intake -->
      <AppCard v-else class="p-6">
        <AppButton variant="ghost" size="sm" class="mb-4" @click="mode = null; error = ''">
          <ArrowLeft class="mr-2 h-4 w-4" /> Back
        </AppButton>

        <form class="space-y-6" @submit.prevent="submitText">
          <div>
            <label for="goal" class="mb-1.5 block font-medium">
              What do you want to learn?
            </label>
            <p class="mb-2 text-sm text-muted-foreground">
              Be as specific as you like — the plan follows what you write here.
            </p>
            <textarea
              id="goal"
              v-model="goal"
              rows="3"
              placeholder="For example: I want to learn Python so I can automate reports at work"
              class="focus-ring w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-base"
              :aria-invalid="!!error"
            />
            <p v-if="error" class="mt-2 text-sm text-destructive" role="alert">{{ error }}</p>
          </div>

          <div>
            <p class="mb-2 font-medium">Where are you starting from?</p>
            <div class="flex flex-wrap gap-2">
              <button
                v-for="l in LEVELS"
                :key="l"
                type="button"
                class="focus-ring rounded-full border-2 px-4 py-1.5 text-sm transition-colors"
                :class="level === l ? 'border-primary bg-primary-soft text-primary' : 'border-border hover:border-primary/50'"
                :aria-pressed="level === l"
                @click="level = level === l ? '' : l"
              >{{ l }}</button>
            </div>
          </div>

          <div>
            <p class="mb-2 font-medium">How long do you have?</p>
            <div class="flex flex-wrap gap-2">
              <button
                v-for="d in DURATIONS"
                :key="d"
                type="button"
                class="focus-ring rounded-full border-2 px-4 py-1.5 text-sm transition-colors"
                :class="duration === d ? 'border-primary bg-primary-soft text-primary' : 'border-border hover:border-primary/50'"
                :aria-pressed="duration === d"
                @click="duration = duration === d ? '' : d"
              >{{ d }}</button>
            </div>
            <p class="mt-2 text-sm text-muted-foreground">This sets how many modules your plan has.</p>
          </div>

          <div>
            <p class="mb-2 font-medium">How do you focus best?</p>
            <div class="flex flex-wrap gap-2">
              <button
                v-for="s in STYLES"
                :key="s"
                type="button"
                class="focus-ring rounded-full border-2 px-4 py-1.5 text-sm transition-colors"
                :class="style === s ? 'border-primary bg-primary-soft text-primary' : 'border-border hover:border-primary/50'"
                :aria-pressed="style === s"
                @click="style = style === s ? '' : s"
              >{{ s }}</button>
            </div>
            <p class="mt-2 text-sm text-muted-foreground">This sets your focus timer length.</p>
          </div>

          <AppButton type="submit" size="lg" class="w-full">
            <Sparkles class="mr-2 h-5 w-5" /> Build my plan
          </AppButton>
        </form>
      </AppCard>
    </div>
  </div>
</template>
