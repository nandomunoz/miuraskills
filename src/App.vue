<script setup>
import { nextTick, watch } from "vue";
import { useRoute } from "vue-router";
import SiteHeader from "./components/SiteHeader.vue";
import SiteFooter from "./components/SiteFooter.vue";

const route = useRoute();

// Moving to another skill changes the page without a load: put the focus on its
// title, so a screen reader announces it and Tab goes on from there.
watch(
  () => route.path,
  async (_path, previous) => {
    if (!previous || route.hash) return;
    await nextTick();
    document.querySelector("h1")?.focus({ preventScroll: true });
  },
);
</script>

<template>
  <a class="luz-skip-link" href="#main">Saltar al contenido</a>
  <SiteHeader />
  <main id="main" tabindex="-1">
    <RouterView :key="route.path" />
  </main>
  <SiteFooter />
</template>
