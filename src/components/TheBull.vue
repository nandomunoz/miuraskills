<script setup>
// El toro en triángulos. La luz sigue al ratón o, sin ratón, al scroll.
import { onBeforeUnmount, onMounted, useTemplateRef, watch } from "vue";
import { POINTS, facets } from "../facets.js";
import { mode } from "../mode.js";

const props = defineProps({ negative: Boolean });
const svg = useTemplateRef("svg");
let bull;

const point = ({ clientX, clientY, pointerType }) => {
  if (pointerType === "mouse") bull.light((clientX / innerWidth) * 2 - 1, (clientY / innerHeight) * 2 - 1);
};
const scroll = () => {
  if (matchMedia("(hover: none)").matches) bull.light(Math.sin(scrollY / 260 - 0.6), -0.7 + Math.sin(scrollY / 400) * 0.6);
};

onMounted(() => {
  bull = facets(svg.value, { negative: props.negative });
  bull.contrast(document.documentElement.dataset.mode === "high-contrast");
  svg.value.dataset.ready = "";
  addEventListener("pointermove", point);
  addEventListener("scroll", scroll, { passive: true });
  scroll();
});
onBeforeUnmount(() => {
  bull.stop();
  removeEventListener("pointermove", point);
  removeEventListener("scroll", scroll);
});
watch(mode, (now) => bull?.contrast(now === "high-contrast"));

defineExpose({
  open: (amount) => bull.open(amount),
  jump: (amount) => bull.jump(amount),
  morph: (to, box) => bull.morph(to, box),
  box: () => svg.value.getBoundingClientRect(),
});
</script>

<template>
  <svg ref="svg" class="bull" viewBox="-2.85 2 69.7 52" aria-hidden="true" focusable="false">
    <polygon v-for="(points, i) in POINTS" :key="i" :points="points" />
  </svg>
</template>
