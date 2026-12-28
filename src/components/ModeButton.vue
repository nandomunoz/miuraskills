<script setup>
import { computed, onMounted } from "vue";
import { useLang } from "../i18n.js";
import { changeMode, mode, modeAfter, readMode } from "../mode.js";

const { t } = useLang();
// Un solo botón: enseña el modo en que estás y cada pulsación pasa al siguiente.
const label = computed(() => t.value.mode(t.value.modes[mode.value], t.value.modes[modeAfter(mode.value)]));
onMounted(readMode);
</script>

<template>
  <button type="button" class="mode" :aria-label="label" :title="label" @click="changeMode">
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path v-if="mode === 'dark'" d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" />
      <template v-else-if="mode === 'light'">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4" />
      </template>
      <template v-else>
        <circle cx="12" cy="12" r="8.5" />
        <path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor" />
      </template>
    </svg>
  </button>
</template>
