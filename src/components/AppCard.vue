<script setup lang="ts">
withDefaults(defineProps<{ padding?: string }>(), { padding: "" });
</script>

<template>
  <div
    :class="[
      'rounded-lg border border-border bg-card text-card-foreground shadow-card',
      padding,
    ]"
  >
    <slot />
  </div>
</template>
