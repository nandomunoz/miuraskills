<script setup>
import { useHead } from "@unhead/vue";
import { skills } from "virtual:skills";
import { site } from "../../site.config.js";
import SkillDirectory from "../components/SkillDirectory.vue";

useHead({ title: `Página no encontrada · ${site.name}`, meta: [{ name: "robots", content: "noindex" }] });
</script>

<template>
  <div>
    <section class="hero" aria-labelledby="missing-title">
      <div class="wrap">
        <h1 id="missing-title" tabindex="-1">Esta página <em>no existe</em></h1>
        <p class="lead">Puede que la skill haya cambiado de nombre. Búscala aquí abajo.</p>
      </div>
    </section>
    <SkillDirectory :skills="skills" heading="Todas las" />
  </div>
</template>
