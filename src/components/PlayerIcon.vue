<script setup>
defineProps({ name: { type: String, required: true } });
const PATHS = {
  play: "M6 3l14 9-14 9z",
  pause: "M5 4h5v16H5zM14 4h5v16h-5z",
  close: "M4 6l2-2 6 6 6-6 2 2-6 6 6 6-2 2-6-6-6 6-2-2 6-6z",
  sound: "M2 9h5l7-6v18l-7-6H2zM17 7l5 5-5 5z",
  mute: "M2 9h5l7-6v18l-7-6H2zM16 10l1.5-1.5 2 2 2-2L23 10l-2 2 2 2-1.5 1.5-2-2-2 2L16 14l2-2z",
  full: "M3 3h8L3 11zM21 21h-8l8-8z",
};
</script>

<template>
  <svg viewBox="0 0 24 24" aria-hidden="true"><path :d="PATHS[name]" /></svg>
</template>
