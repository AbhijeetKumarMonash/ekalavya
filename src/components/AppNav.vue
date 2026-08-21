<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";
import { RouterLink } from "vue-router";
import { Sun, Moon, Monitor, SlidersHorizontal, Check } from "lucide-vue-next";
import { usePreferencesStore, type Theme } from "@/stores/preferences";
import { useLearningStore } from "@/stores/learning";
import { brand } from "@/config/brand";

const prefs = usePreferencesStore();
const learning = useLearningStore();
const open = ref(false);
const root = ref<HTMLElement | null>(null);

const themeOptions: { value: Theme; label: string; icon: typeof Sun }[] = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
];

function onDocClick(e: MouseEvent) {
  if (root.value && !root.value.contains(e.target as Node)) open.value = false;
}
function onKey(e: KeyboardEvent) {
  if (e.key === "Escape") open.value = false;
}

onMounted(() => {
  document.addEventListener("click", onDocClick);
  document.addEventListener("keydown", onKey);
});
onBeforeUnmount(() => {
  document.removeEventListener("click", onDocClick);
  document.removeEventListener("keydown", onKey);
});
</script>

<template>
  <header class="border-b border-border bg-card/80 backdrop-blur">
    <nav class="container mx-auto flex items-center justify-between px-4 py-3">
      <div class="flex items-center gap-6">
        <RouterLink to="/" class="flex items-center gap-2 text-xl font-semibold text-primary">
          {{ brand.name }}
        </RouterLink>
        <RouterLink
          v-if="learning.hasCurriculum"
          to="/curriculum"
          class="focus-ring rounded text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          My plan
        </RouterLink>
        <RouterLink
          to="/about"
          class="focus-ring hidden rounded text-sm font-medium text-muted-foreground hover:text-foreground sm:inline"
        >
          Why Ekalavya
        </RouterLink>
      </div>

      <div ref="root" class="relative">
        <button
          type="button"
          class="focus-ring inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium hover:bg-accent hover:text-accent-foreground"
          :aria-expanded="open"
          aria-haspopup="true"
          @click="open = !open"
        >
          <SlidersHorizontal class="h-4 w-4" />
          Display
        </button>

        <div
          v-if="open"
          class="animate-scale-in absolute right-0 z-50 mt-2 w-64 rounded-xl border border-border bg-popover p-4 text-popover-foreground shadow-lg"
          role="menu"
        >
          <p class="mb-2 text-sm font-semibold">Theme</p>
          <div class="mb-4 grid grid-cols-3 gap-2">
            <button
              v-for="opt in themeOptions"
              :key="opt.value"
              type="button"
              class="focus-ring flex flex-col items-center gap-1 rounded-lg border-2 py-2 text-xs transition-colors"
              :class="
                prefs.theme === opt.value
                  ? 'border-primary bg-primary/5 text-primary'
                  : 'border-border hover:border-primary/50'
              "
              :aria-pressed="prefs.theme === opt.value"
              @click="prefs.setTheme(opt.value)"
            >
              <component :is="opt.icon" class="h-4 w-4" />
              {{ opt.label }}
            </button>
          </div>

          <button
            type="button"
            class="focus-ring flex w-full items-center justify-between rounded-lg px-2 py-2 text-sm hover:bg-accent hover:text-accent-foreground"
            :aria-pressed="prefs.reduceMotion"
            @click="prefs.setReduceMotion(!prefs.reduceMotion)"
          >
            <span>Reduce motion</span>
            <span
              class="flex h-5 w-5 items-center justify-center rounded border-2"
              :class="prefs.reduceMotion ? 'border-primary bg-primary text-primary-foreground' : 'border-border'"
            >
              <Check v-if="prefs.reduceMotion" class="h-3 w-3" />
            </span>
          </button>

          <button
            type="button"
            class="focus-ring flex w-full items-center justify-between rounded-lg px-2 py-2 text-sm hover:bg-accent hover:text-accent-foreground"
            :aria-pressed="prefs.largeText"
            @click="prefs.setLargeText(!prefs.largeText)"
          >
            <span>Larger text</span>
            <span
              class="flex h-5 w-5 items-center justify-center rounded border-2"
              :class="prefs.largeText ? 'border-primary bg-primary text-primary-foreground' : 'border-border'"
            >
              <Check v-if="prefs.largeText" class="h-3 w-3" />
            </span>
          </button>
        </div>
      </div>
    </nav>
  </header>
</template>
