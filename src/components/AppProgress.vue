<script setup lang="ts">
import { computed } from "vue";
const props = withDefaults(defineProps<{ value?: number }>(), { value: 0 });
const clamped = computed(() => Math.max(0, Math.min(100, props.value)));
</script>

<template>
  <div class="relative h-4 w-full overflow-hidden rounded-full bg-progress-empty">
    <div
      class="h-full rounded-full bg-progress-fill transition-all duration-500"
      :style="{ width: clamped + '%' }"
    />
  </div>
</template>
