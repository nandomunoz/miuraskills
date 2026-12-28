<script setup>
// El catálogo: los comandos en grande. Con ratón, la ficha de la skill elegida
// va al lado; en móvil y tablet, cada comando lleva debajo su descripción y al
// tocarlo se abre su página.
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from "vue";
import { useLang } from "../i18n.js";
import { allTags, filterSkills } from "../search.js";
import { clamp } from "../utils.js";
import CopyButton from "./CopyButton.vue";

const props = defineProps({ skills: { type: Array, required: true } });
const { lang, t, to } = useLang();
const command = ({ name }) => `/${name}`;

const query = ref("");
const tag = ref("");
const active = ref(0);
const y = ref(0);
const tags = computed(() => allTags(props.skills));
const found = computed(() => filterSkills(props.skills, query.value, tag.value));
const chosen = computed(() => found.value[active.value]);

const cat = useTemplateRef("cat");
const bar = useTemplateRef("bar");
const index = useTemplateRef("index");
const card = useTemplateRef("card");
const inner = useTemplateRef("inner");
let inline; // la misma condición está en app.css

async function pick(i) {
  if (i === active.value) return;
  active.value = i;
  await nextTick();
  beside();
}
// La ficha se pone a la altura del comando elegido: así el ratón llega al botón
// sin cruzar por encima de otras skills.
function beside() {
  const row = index.value?.children[active.value];
  if (inline.matches || !row || !inner.value) return;
  const top = card.value.getBoundingClientRect().top;
  // Nunca pasa del final del catálogo: la sección siguiente la taparía.
  const floor = Math.min(innerHeight - 32, cat.value.getBoundingClientRect().bottom - 64);
  y.value = Math.round(clamp(row.getBoundingClientRect().top + 8 - top, 0, Math.max(0, floor - top - inner.value.offsetHeight)));
}
// La marca baja por la pantalla a la vez que la lista sube: la primera y la
// última skill se alcanzan sin dejar huecos vacíos.
function follow() {
  if (inline.matches || !found.value.length) return;
  const box = index.value.getBoundingClientRect();
  const from = bar.value.getBoundingClientRect().bottom;
  const range = box.height - (innerHeight - from);
  if (range > 0) pick(Math.min(found.value.length - 1, Math.floor(clamp((from - box.top) / range) * found.value.length)));
  beside();
}
const point = (i, { pointerType }) => pointerType === "mouse" && pick(i);
const focus = (i, { target }) => target.matches(":focus-visible") && pick(i);

watch(lang, () => (tag.value = ""));
watch([query, tag], async () => {
  active.value = 0;
  await nextTick();
  if (cat.value.getBoundingClientRect().top < 0) scrollTo({ top: cat.value.offsetTop, behavior: "instant" });
  follow();
});
onMounted(() => {
  inline = matchMedia("(width < 60em), (hover: none)");
  inline.addEventListener("change", follow);
  addEventListener("scroll", follow, { passive: true });
  addEventListener("resize", follow);
  document.fonts.ready.then(() => cat.value && follow());
  follow();
});
onBeforeUnmount(() => {
  inline.removeEventListener("change", follow);
  removeEventListener("scroll", follow);
  removeEventListener("resize", follow);
});
</script>

<template>
  <section id="skills" ref="cat" class="cat" :aria-label="t.all">
    <div ref="bar" class="top">
      <label><span class="sr">{{ t.searchLabel }}</span><input v-model="query" type="search" :placeholder="t.search" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" /></label>
      <p role="status">{{ t.count(found.length) }}</p>
      <div class="chips" role="group" :aria-label="t.filter">
        <button v-for="name in ['', ...tags]" :key="name" type="button" :aria-pressed="tag === name" @click="tag = name">{{ name || t.every }}</button>
      </div>
    </div>
    <ol v-if="found.length" ref="index" class="index">
      <li v-for="(skill, i) in found" :key="skill.name" :class="{ 'is-active': i === active }">
        <RouterLink :to="to(skill.name)" @pointermove="point(i, $event)" @focus="focus(i, $event)"><bdi dir="ltr">{{ command(skill) }}</bdi><small>{{ skill.summary }}</small></RouterLink>
      </li>
    </ol>
    <p v-else class="index nothing">{{ t.none }}</p>
    <aside ref="card" class="card" :aria-label="t.chosen">
      <div v-if="chosen" ref="inner" class="inner" :style="{ '--y': `${y}px` }">
        <h2 v-if="chosen.title !== command(chosen)">{{ chosen.title }}</h2>
        <p class="what">{{ chosen.summary }}</p>
        <p v-if="chosen.tags.length" class="tags-of">{{ chosen.tags.join(", ") }}</p>
        <div class="do">
          <CopyButton :key="chosen.name" :prompt="chosen.prompt" :aria-label="t.copyOf(command(chosen))" />
          <RouterLink :to="to(chosen.name)" :aria-label="t.pageOf(command(chosen))">{{ t.page }}</RouterLink>
        </div>
      </div>
    </aside>
  </section>
</template>
