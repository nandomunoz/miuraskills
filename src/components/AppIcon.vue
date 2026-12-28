<script setup>
const props = defineProps({ name: { type: String, required: true } });
const paths = {
  sun: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41",
  moon: "M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z",
  home: "M3 11l9-8 9 8M5 10v10h14V10M10 20v-6h4v6",
  grid: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  code: "m8 7-5 5 5 5M16 7l5 5-5 5",
  copy: "M8 8h12v12H8zM16 8V4H4v12h4",
  check: "m5 12.5 4.5 4.5L19 7.5",
};
</script>

<template>
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
    <template v-if="props.name === 'contrast'">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" />
    </template>
    <path v-else :d="paths[props.name]" />
  </svg>
</template>
