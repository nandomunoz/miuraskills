<script setup>
import { useTemplateRef } from "vue";
import { useRoute } from "vue-router";
import { LANGS, dirOf, pathTo, useLang } from "../i18n.js";

const { lang, t } = useLang();
const route = useRoute();
const menu = useTemplateRef("menu");
</script>

<template>
  <button type="button" class="lang" popovertarget="langs">
    <span class="sr">{{ t.language }}: </span>
    <span class="lang-name">{{ LANGS[lang] }}</span>
    <span class="lang-code" aria-hidden="true">{{ lang.toUpperCase() }}</span>
  </button>
  <ul id="langs" ref="menu" popover>
    <li v-for="(name, code) in LANGS" :key="code">
      <RouterLink :to="pathTo(code, route.meta.name)" :lang="code" :dir="dirOf(code)" :hreflang="code" @click="menu.hidePopover()">{{ name }}</RouterLink>
    </li>
  </ul>
</template>
