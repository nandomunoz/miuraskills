<script setup>
import { computed, onMounted, ref } from "vue";
import AppIcon from "./AppIcon.vue";

const KEY = "miuraskills-mode";
const MODES = ["light", "dark", "high-contrast"];
const NAMES = { light: "claro", dark: "oscuro", "high-contrast": "alto contraste" };

// The script in index.html has already painted the right mode: read it from there.
const mode = ref("light");
onMounted(() => (mode.value = document.documentElement.dataset.mode));

const next = computed(() => MODES[(MODES.indexOf(mode.value) + 1) % MODES.length]);
const label = computed(() => `Modo de color: ${NAMES[mode.value]}. Cambiar a ${NAMES[next.value]}`);

function change() {
  mode.value = next.value;
  document.documentElement.dataset.mode = mode.value;
  try {
    localStorage.setItem(KEY, mode.value);
  } catch {
    // Storage is off: the mode still applies to this visit.
  }
}
</script>

<template>
  <button class="icon-btn" type="button" :aria-label="label" :title="label" @click="change">
    <AppIcon class="icon-light" name="sun" />
    <AppIcon class="icon-dark" name="moon" />
    <AppIcon class="icon-high-contrast" name="contrast" />
  </button>
</template>
