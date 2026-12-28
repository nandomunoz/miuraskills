<script setup>
import { useHead } from "@unhead/vue";
import { skills, featuredName } from "virtual:skills";
import { site, siteUrl } from "../../site.config.js";
import CopyPrompt from "../components/CopyPrompt.vue";
import SkillDirectory from "../components/SkillDirectory.vue";
import SkillExample from "../components/SkillExample.vue";

// With no name this is the home page, which shows the featured skill.
const props = defineProps({ name: { type: String, default: "" } });

const skill = skills.find(({ name }) => name === (props.name || featuredName));
const others = skills.filter((other) => other !== skill);
// The prompt and the social tags need the public address; the page itself loads
// the example from wherever it is being served.
const example = skill.example && { ...skill.example, src: new URL(skill.example.url).pathname };

const title = props.name ? `${skill.title} · ${site.name}` : `${site.name}: instala una skill con un prompt`;
const description = props.name ? skill.summary : site.description;
const url = siteUrl(props.name ? `${props.name}/` : "");
const image = example?.type === "image" ? example : null;

useHead({
  title,
  link: [{ rel: "canonical", href: url }],
  meta: [
    { name: "description", content: description },
    { property: "og:type", content: "website" },
    { property: "og:locale", content: "es_ES" },
    { property: "og:site_name", content: site.name },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:url", content: url },
    { name: "twitter:card", content: image ? "summary_large_image" : "summary" },
    ...(image
      ? [
          { property: "og:image", content: image.url },
          { property: "og:image:alt", content: image.alt },
        ]
      : []),
  ],
});
</script>

<template>
  <div>
    <section class="hero" aria-labelledby="skill-title">
      <div class="wrap">
        <p v-if="!props.name" class="eyebrow">Skill destacada</p>
        <h1 id="skill-title" tabindex="-1">{{ skill.title }}</h1>
        <p class="lead">{{ skill.summary }}</p>
        <p v-if="skill.tags.length" class="tags tags--center">
          <span v-for="tag in skill.tags" :key="tag" class="luz-tag luz-tag--blue">{{ tag }}</span>
        </p>
        <div class="tool" :class="{ 'tool--split': example }">
          <SkillExample v-if="example" :example="example" />
          <CopyPrompt :prompt="skill.prompt" />
        </div>
      </div>
    </section>
    <SkillDirectory :skills="others" />
  </div>
</template>
