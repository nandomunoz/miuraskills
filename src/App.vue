<script setup>
import { nextTick, watch } from "vue";
import { useHead } from "@unhead/vue";
import { useRoute } from "vue-router";
import SiteHeader from "./components/SiteHeader.vue";
import SiteFooter from "./components/SiteFooter.vue";
import { useLang } from "./i18n.js";
import { said } from "./say.js";

const route = useRoute();
const { t } = useLang();

// vite-ssg pone su propio viewport; este llega hasta los bordes en móviles con muesca.
useHead({ meta: [{ name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" }] });

// Pasar a otra skill cambia la página sin recargar: el foco va a su título, para
// que un lector de pantalla la anuncie y el tabulador siga desde ahí. Al cambiar
// de idioma la skill es la misma y el foco no se mueve.
watch(
  () => route.meta.name,
  async (_name, before) => {
    if (before === undefined || route.hash) return;
    await nextTick();
    document.querySelector("h1")?.focus({ preventScroll: true });
  },
);
</script>

<template>
  <a class="luz-skip-link" href="#main">{{ t.skip }}</a>
  <SiteHeader />
  <main id="main" tabindex="-1"><RouterView /></main>
  <SiteFooter />
  <p class="sr" role="status">{{ said }}</p>
</template>
