<script setup>
import { site } from "../../site.config.js";
</script>

<template>
  <!-- The bull of public/logo.svg, in the colours of the place it is in. -->
  <svg class="brand-bull" viewBox="0 0 66 56" aria-hidden="true" focusable="false">
    <path fill="currentColor" fill-rule="evenodd" d="M32 16.8L25.4 15.7L22.2 23.6L20.4 26L8.6 28.6L13 32.6L20 31.4L22.6 39.6L20 44L23.6 51L28 53L32 53L36 53L40.4 51L44 44L41.4 39.6L44 31.4L51 32.6L55.4 28.6L43.6 26L41.8 23.6L38.6 15.7L32 16.8ZM21.7 30.2L31.1 36L25.5 36ZM42.3 30.2L32.9 36L38.5 36ZM23.6 43.6L28.6 46.1L26 47.6ZM40.4 43.6L35.4 46.1L38 47.6Z" />
    <path fill="currentColor" d="M22.2 23.6L9 23.6L2.6 14L6.4 3L10 12.4L15.4 15.7L25.4 15.7L30 20Z" />
    <path class="brand-horn" d="M43.5 23.6L56.7 23.6L63.1 14L59.3 3L55.7 12.4L50.3 15.7L40.3 15.7Z" />
  </svg>
  <span>{{ site.name }}</span>
</template>
