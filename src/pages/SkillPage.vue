<script setup>
// La única página del sitio: la portada de una skill y, debajo, el catálogo.
// Vue la reutiliza al pasar de una skill a otra, así que la búsqueda se conserva.
import { computed } from "vue";
import { useHead } from "@unhead/vue";
import { skills, featuredName } from "virtual:skills";
import { site, siteUrl } from "../../site.config.js";
import { LANGS, LOCALES, localize, pathTo, useLang } from "../i18n.js";
import FaqSection from "../components/FaqSection.vue";
import SkillHero from "../components/SkillHero.vue";
import SkillIndex from "../components/SkillIndex.vue";

const props = defineProps({
  name: { type: String, default: "" }, // vacío: la portada, con la skill destacada
  missing: Boolean,
});
const { lang, t } = useLang();

const all = computed(() => skills.map((skill) => localize(skill, lang.value)));
const skill = computed(() =>
  props.missing
    ? { name: "404", summary: t.value.missing, example: null, prompt: "" }
    : all.value.find(({ name }) => name === (props.name || featuredName)));

const urlIn = (code) => siteUrl(pathTo(code, props.name).slice(1));

useHead(() => {
  if (props.missing) {
    return {
      htmlAttrs: { lang: lang.value },
      title: `${t.value.missingTitle} · ${site.name}`,
      meta: [{ name: "robots", content: "noindex" }],
    };
  }
  const { summary, example } = skill.value;
  const title = props.name ? `/${props.name} · ${site.name}` : t.value.homeTitle;
  const description = props.name ? summary : t.value.homeDescription;
  const image = example?.type === "image" ? example : null;
  return {
    htmlAttrs: { lang: lang.value },
    title,
    link: [
      { rel: "canonical", href: urlIn(lang.value) },
      ...Object.keys(LANGS).map((code) => ({ rel: "alternate", hreflang: code, href: urlIn(code) })),
      { rel: "alternate", hreflang: "x-default", href: urlIn("es") },
    ],
    meta: [
      { name: "description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: LOCALES[lang.value] },
      { property: "og:site_name", content: site.name },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:url", content: urlIn(lang.value) },
      { name: "twitter:card", content: image ? "summary_large_image" : "summary" },
      ...(image ? [{ property: "og:image", content: image.url }, { property: "og:image:alt", content: image.alt }] : []),
    ],
  };
});
</script>

<template>
  <div>
    <SkillHero :skill="skill" />
    <SkillIndex :skills="all" />
    <FaqSection />
  </div>
</template>
