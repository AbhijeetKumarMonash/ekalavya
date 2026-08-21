<script setup lang="ts">
import { onMounted } from "vue";
import { useRoute, RouterLink } from "vue-router";

const route = useRoute();
onMounted(() => {
  console.error("404: route not found:", route.fullPath);
});
</script>

<template>
  <div class="flex min-h-screen items-center justify-center gradient-calm">
    <div class="text-center">
      <h1 class="mb-4 text-6xl font-bold text-primary">404</h1>
      <p class="mb-6 text-xl text-muted-foreground">This page wandered off the path.</p>
      <RouterLink to="/" class="text-primary underline hover:opacity-80">Return home</RouterLink>
    </div>
  </div>
</template>
