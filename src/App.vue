<script setup lang="ts">
import { onMounted, watch } from "vue";
import { RouterView } from "vue-router";
import AppNav from "@/components/AppNav.vue";
import AppToaster from "@/components/AppToaster.vue";
import { usePreferencesStore } from "@/stores/preferences";

const prefs = usePreferencesStore();

// Apply saved/OS preferences on first paint, and whenever they change
// (covers hydration from localStorage, which bypasses the setters).
onMounted(() => prefs.apply());
watch(
  () => [prefs.theme, prefs.reduceMotion, prefs.largeText],
  () => prefs.apply(),
);

// Keep "System" theme reactive to OS changes while the app is open.
if (typeof window !== "undefined" && window.matchMedia) {
  window
    .matchMedia("(prefers-color-scheme: dark)")
    .addEventListener("change", () => {
      if (prefs.theme === "system") prefs.apply();
    });
}
</script>

<template>
  <AppNav />
  <RouterView />
  <AppToaster />
</template>
