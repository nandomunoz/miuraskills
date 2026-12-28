<script setup>
import { site } from "../../site.config.js";
import { useLang } from "../i18n.js";
import BrandName from "./BrandName.vue";
import LangMenu from "./LangMenu.vue";
import ModeButton from "./ModeButton.vue";

const { t, to } = useLang();
</script>

<template>
  <header>
    <RouterLink class="brand" :to="to()" :aria-label="t.home"><BrandName /></RouterLink>
    <nav :aria-label="t.site"><a class="wide" href="#skills">{{ t.skills }}</a><a href="#about"><span class="about-long">{{ t.about }}</span><span class="about-short">{{ t.aboutShort }}</span></a><a class="wide" :href="site.repo">GitHub</a></nav>
    <LangMenu />
    <ModeButton />
  </header>
</template>
