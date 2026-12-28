<script setup>
// La ficha técnica de una skill, en una modal. Para añadir un apartado: su lista
// en tech.yaml, su lectura en lib/skills.js y otra entrada en `sections`.
import { computed, useTemplateRef } from "vue";
import { site } from "../../site.config.js";
import { useLang, withCommands } from "../i18n.js";
import PlayerIcon from "./PlayerIcon.vue";

const props = defineProps({ skill: { type: Object, required: true } });
const { lang, t } = useLang();
const dialog = useTemplateRef("dialog");

const sections = computed(() => {
  const { licence, collection, licences, dependencies } = props.skill.tech;
  const own = licence && { name: t.value.thisSkill, licence, note: collection && t.value.partOf(collection), url: `${site.repo}/blob/main/skills/${props.skill.name}/LICENSE` };
  return [
    { title: t.value.licences, items: [...(own ? [own] : []), ...(licences ?? [])], empty: t.value.unknown },
    { title: t.value.dependencies, items: dependencies ?? [], empty: dependencies ? t.value.noDependencies : t.value.unknown },
  ];
});

defineExpose({ open: () => dialog.value.showModal() });
</script>

<template>
  <!-- El contenido llena la modal: un clic en el propio <dialog> es un clic fuera. -->
  <dialog ref="dialog" class="tech" aria-labelledby="tech-title" @click.self="dialog.close()">
    <div class="tech-in">
      <div class="tech-top">
        <h2 id="tech-title">{{ t.techOf(`/${skill.name}`) }}</h2>
        <button type="button" :aria-label="t.close" @click="dialog.close()"><PlayerIcon name="close" /></button>
      </div>
      <section v-if="skill.tech.use">
        <h3>{{ t.use }}</h3>
        <p>{{ withCommands(skill.tech.use, lang) }}</p>
      </section>
      <section v-for="{ title, items, empty } in sections" :key="title">
        <h3>{{ title }}</h3>
        <ul v-if="items.length">
          <li v-for="item in items" :key="item.name">
            <p><a v-if="item.url" :href="item.url">{{ item.name }}</a><template v-else>{{ item.name }}</template><template v-if="item.optional"> ({{ t.optional }})</template></p>
            <p class="tech-more">{{ item.licence }}</p>
            <p v-if="item.note" class="tech-more">{{ item.note }}</p>
          </li>
        </ul>
        <p v-else>{{ empty }}</p>
      </section>
    </div>
  </dialog>
</template>
