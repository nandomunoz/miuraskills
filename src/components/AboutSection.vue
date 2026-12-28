<script setup>
import { pathTo, useLang } from "../i18n.js";

const { lang, t } = useLang();
</script>

<template>
  <section id="about" class="about" aria-labelledby="about-title">
    <h2 id="about-title">{{ t.about }}</h2>
    <div>
      <p v-for="text in t.aboutText" :key="text">{{ text }}</p>
      <p class="about-links"><a :href="`https://nandomunoz.com${pathTo(lang)}`">nandomunoz.com</a><a href="https://luzds.com/">LUZ</a></p>
    </div>
  </section>
</template>
