<script setup lang="ts">
import { useToast } from "@/composables/useToast";
const { toasts, dismiss } = useToast();
</script>

<template>
  <div class="pointer-events-none fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-3">
    <div
      v-for="t in toasts"
      :key="t.id"
      class="pointer-events-auto animate-slide-up rounded-xl border p-4 shadow-lg"
      :class="
        t.variant === 'destructive'
          ? 'border-destructive bg-destructive text-destructive-foreground'
          : 'border-border bg-card text-card-foreground'
      "
      role="status"
      @click="dismiss(t.id)"
    >
      <p class="font-semibold">{{ t.title }}</p>
      <p v-if="t.description" class="mt-1 text-sm opacity-90">{{ t.description }}</p>
    </div>
  </div>
</template>
