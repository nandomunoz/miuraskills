<script setup>
// La única página del sitio: su portada, o la de una skill, y debajo el catálogo.
// Vue la reutiliza al pasar de una skill a otra, así que la búsqueda se conserva.
import { computed } from "vue";
import { useHead } from "@unhead/vue";
import { skills } from "virtual:skills";
import { site, siteUrl } from "../../site.config.js";
import { LANGS, LOCALES, dirOf, localize, useLang } from "../i18n.js";
import { cardUrl, markdownUrl, structuredData, urlIn } from "../seo.js";
import AboutSection from "../components/AboutSection.vue";
import FaqSection from "../components/FaqSection.vue";
import SkillHero from "../components/SkillHero.vue";
import SkillIndex from "../components/SkillIndex.vue";

const props = defineProps({
  name: { type: String, default: "" }, // vacío: la portada del sitio
  missing: Boolean,
});
const { lang, t } = useLang();

const all = computed(() => skills.map((skill) => localize(skill, lang.value)));
const skill = computed(() =>
  props.missing
    ? { name: "404", summary: t.value.missing, example: null, prompt: "" }
    : all.value.find(({ name }) => name === props.name) ?? { name: "", heading: "Miura skills", summary: t.value.tagline[0], stress: t.value.tagline[1], example: null, film: siteUrl(`portada/${lang.value}`), prompt: "" });

useHead(() => {
  if (props.missing) {
    return {
      htmlAttrs: { lang: lang.value, dir: dirOf(lang.value) },
      title: `${t.value.missingTitle} · ${site.name}`,
      meta: [{ name: "robots", content: "noindex" }],
    };
  }
  const { summary, headline } = skill.value;
  const title = props.name ? `/${props.name}${headline && `: ${headline}`} · ${site.name}` : t.value.homeTitle;
  const description = props.name ? summary : t.value.homeDescription;
  const url = urlIn(lang.value, props.name);
  return {
    htmlAttrs: { lang: lang.value, dir: dirOf(lang.value) },
    title,
    link: [
      { rel: "canonical", href: url },
      ...Object.keys(LANGS).map((code) => ({ rel: "alternate", hreflang: code, href: urlIn(code, props.name) })),
      { rel: "alternate", hreflang: "x-default", href: urlIn("es", props.name) },
      { rel: "alternate", type: "text/markdown", href: markdownUrl(lang.value, props.name) },
    ],
    meta: [
      { name: "description", content: description },
      { name: "author", content: "Nando Muñoz" },
      { name: "robots", content: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: LOCALES[lang.value] },
      { property: "og:site_name", content: site.name },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:url", content: url },
      ...Object.keys(LANGS).filter((code) => code !== lang.value).map((code) => ({ property: "og:locale:alternate", content: LOCALES[code] })),
      { property: "og:image", content: cardUrl(lang.value, props.name) },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: `${site.name}${props.name && `: /${props.name}`}. ${summary}` },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:creator", content: "@soynandomunoz" },
    ],
    script: [{
      type: "application/ld+json",
      innerHTML: structuredData({ lang: lang.value, t: t.value, name: props.name, skill: skill.value, skills: all.value }),
    }],
  };
});
</script>

<template>
  <div>
    <SkillHero :skill="skill" />
    <SkillIndex :skills="all" />
    <FaqSection />
    <AboutSection />
  </div>
</template>
