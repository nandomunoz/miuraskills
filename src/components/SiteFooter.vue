<script setup>
import { site } from "../../site.config.js";
import AppIcon from "./AppIcon.vue";
import BrandName from "./BrandName.vue";
</script>

<template>
  <footer class="foot">
    <div class="wrap foot-in">
      <div class="foot-brand">
        <span class="brand"><BrandName /></span>
        <p>{{ site.description }}</p>
      </div>
      <nav class="foot-col" aria-label="Pie de página">
        <h2>Explora</h2>
        <ul>
          <li><RouterLink to="/">Inicio</RouterLink></li>
          <li><a href="#skills">Skills</a></li>
          <li><a :href="site.repo">GitHub</a></li>
        </ul>
      </nav>
    </div>
    <div class="wrap legal">
      <small>
        © 2026 <a href="https://nandomunoz.com/">Nando Muñoz</a> ·
        <a href="https://luzds.com/">Diseño con LUZ</a> ·
        <a href="https://opensource.org/licenses/MIT">MIT</a>
      </small>
    </div>
  </footer>
  <nav class="tabbar" aria-label="Principal">
    <RouterLink to="/"><AppIcon name="home" /><span>Inicio</span></RouterLink>
    <a href="#skills"><AppIcon name="grid" /><span>Skills</span></a>
    <a :href="site.repo"><AppIcon name="code" /><span>GitHub</span></a>
  </nav>
</template>
