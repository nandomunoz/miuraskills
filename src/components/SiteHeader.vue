<script setup>
import { site } from "../../site.config.js";
import BrandName from "./BrandName.vue";
import ModeButton from "./ModeButton.vue";
</script>

<template>
  <header class="top">
    <div class="wrap top-in">
      <RouterLink class="brand" to="/" :aria-label="`${site.name}, inicio`"><BrandName /></RouterLink>
      <nav class="top-nav" aria-label="Sitio">
        <a href="#skills">Skills</a>
        <a :href="site.repo">GitHub</a>
      </nav>
      <ModeButton />
    </div>
  </header>
</template>
