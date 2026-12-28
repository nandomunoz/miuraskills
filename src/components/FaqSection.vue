<script setup>
import { onBeforeUnmount, onMounted, useTemplateRef } from "vue";
import { useLang } from "../i18n.js";
import { clamp } from "../utils.js";
import TheBull from "./TheBull.vue";

const { t } = useLang();
const bull = useTemplateRef("bull");

// El toro llega en trozos y está entero en cuanto cabe en pantalla.
function scroll() {
  const box = bull.value.box();
  bull.value.open(Math.round(clamp((box.bottom - innerHeight) / box.height) * 30) / 100);
}
onMounted(() => {
  addEventListener("scroll", scroll, { passive: true });
  scroll();
});
onBeforeUnmount(() => removeEventListener("scroll", scroll));
</script>

<template>
  <section id="faq" class="faq" aria-labelledby="faq-title">
    <div class="faq-list">
      <h2 id="faq-title">{{ t.faq }}</h2>
      <!-- Los textos son de i18n.js y alguno lleva <code>. -->
      <details v-for="[question, answer] in t.questions" :key="question"><summary>{{ question }}</summary><p v-html="answer" /></details>
    </div>
    <TheBull ref="bull" negative />
  </section>
</template>
