<script setup>
import { site } from "../../site.config.js";
import { useLang } from "../i18n.js";

const { t } = useLang();
const licences = `${import.meta.env.BASE_URL}licencias.txt`;
</script>

<template>
  <footer>
    <span>© 2026 <a href="https://nandomunoz.com/">Nando Muñoz</a></span>
    <a :href="licences">{{ t.licence }}</a>
    <a :href="t.privacyUrl">{{ t.privacy }}</a>
    <a class="foot-git" :href="site.repo">GitHub</a>
    <a href="https://luzds.com/">{{ t.made }}</a>
  </footer>
</template>
