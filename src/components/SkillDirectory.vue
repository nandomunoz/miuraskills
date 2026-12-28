<script setup>
import { computed, ref } from "vue";
import { allTags, filterSkills } from "../search.js";

const props = defineProps({
  skills: { type: Array, required: true },
  heading: { type: String, default: "Otras" },
});

const query = ref("");
const tag = ref("");
const tags = computed(() => allTags(props.skills));
const found = computed(() => filterSkills(props.skills, query.value, tag.value));
const status = computed(() => `${found.value.length} ${found.value.length === 1 ? "skill" : "skills"}`);

function clear() {
  query.value = "";
  tag.value = "";
}
</script>

<template>
  <section id="skills" class="sec" aria-labelledby="skills-title">
    <div class="wrap">
      <h2 id="skills-title" class="section-title">{{ heading }} <em>skills</em></h2>
      <template v-if="skills.length">
        <p class="section-sub">Cada una tiene su página, con el prompt listo para copiar.</p>
        <search class="dir-search">
          <label class="sr-only" for="skill-search">Buscar skills</label>
          <input id="skill-search" v-model="query" type="search" placeholder="Busca por nombre, descripción o etiqueta" autocomplete="off" autocapitalize="off" spellcheck="false" />
        </search>
        <div v-if="tags.length" class="pills" role="group" aria-label="Filtrar por etiqueta">
          <button class="pill" type="button" :aria-pressed="tag === ''" @click="tag = ''">Todas</button>
          <button v-for="item in tags" :key="item" class="pill" type="button" :aria-pressed="tag === item" @click="tag = tag === item ? '' : item">{{ item }}</button>
        </div>
        <p class="dir-status" role="status">{{ status }}</p>
        <ul v-if="found.length" class="cards">
          <li v-for="skill in found" :key="skill.name">
            <RouterLink class="card" :to="`/${skill.name}/`">
              <h3>{{ skill.title }}</h3>
              <p>{{ skill.summary }}</p>
              <span v-if="skill.tags.length" class="tags">
                <span v-for="item in skill.tags" :key="item" class="luz-tag luz-tag--gray">{{ item }}</span>
              </span>
            </RouterLink>
          </li>
        </ul>
        <div v-else class="empty">
          <p>Ninguna skill coincide con esa búsqueda.</p>
          <button class="luz-btn luz-btn--outline" type="button" @click="clear">Borrar la búsqueda</button>
        </div>
      </template>
      <p v-else class="empty">Todavía no hay más skills.</p>
    </div>
  </section>
</template>
