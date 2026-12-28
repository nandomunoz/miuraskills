<script setup>
// La portada del sitio o la de una skill: el toro a un lado y el titular al otro. El
// ejemplo sale del propio toro: sus piezas forman la pantalla.
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from "vue";
import { useLang } from "../i18n.js";
import { calm, clamp, halve } from "../utils.js";
import CopyButton from "./CopyButton.vue";
import PlayerIcon from "./PlayerIcon.vue";
import SkillPlayer from "./SkillPlayer.vue";
import SkillTech from "./SkillTech.vue";
import TheBull from "./TheBull.vue";

// La portada del sitio llega como una skill sin nombre y con `heading`.
const props = defineProps({ skill: { type: Object, required: true } });
const { t } = useLang();

// El titular de una skill es lo que se escribe para usarla.
const lines = computed(() => props.skill.heading?.split(/(?<= )/) ?? halve(`/${props.skill.name}`.split(/(?<=-)/)));
const longest = computed(() => Math.max(5, ...lines.value.map((line) => line.length)));
const isVideo = computed(() => props.skill.example?.type === "video");

const hero = useTemplateRef("hero");
const bull = useTemplateRef("bull");
const player = useTemplateRef("player");
const play = useTemplateRef("play");
const tech = useTemplateRef("tech");
const showing = ref(false);
const shown = ref(false);
const gone = ref(0);

async function show() {
  if (showing.value) return;
  showing.value = true;
  player.value.unlock();
  bull.value.open(0);
  await bull.value.morph(1, player.value.box());
  if (!showing.value) return;
  shown.value = true;
  await nextTick();
  player.value.focus();
  player.value.play();
}
async function hide({ instant = false } = {}) {
  if (!showing.value) return;
  showing.value = false;
  shown.value = false;
  player.value?.rewind();
  const back = bull.value.morph(0);
  if (instant) return;
  await back;
  if (!showing.value) play.value?.focus({ preventScroll: true });
}
async function close() {
  if (document.fullscreenElement) await document.exitFullscreen();
  hide();
}
// Vale toda la superficie: el toro entero abre y el ejemplo entero cierra. La
// barra queda fuera, salvo su botón de cerrar.
function press({ target }) {
  if (!props.skill.example) return;
  if (!showing.value) show();
  else if (shown.value && (target.closest(".close") || !target.closest(".bar"))) close();
}
// Con la ficha técnica abierta, Escape cierra solo la ficha.
const key = (event) => event.key === "Escape" && !document.querySelector("dialog[open]") && showing.value && !document.fullscreenElement && close();

// Al abrir una skill, los trozos del toro se juntan, y el play aparece cuando
// ya está entero.
function assemble() {
  bull.value.jump(1.6);
  bull.value.open(0);
  play.value?.getAnimations().forEach((animation) => animation.cancel());
  if (!calm()) play.value?.animate({ opacity: [0, 0, 1] }, { duration: 1500, easing: "ease-out" });
}
// La portada se queda quieta y el catálogo le pasa por encima. Si es más alta
// que la pantalla, primero se deja ver entera.
const pin = () => (hero.value.style.insetBlockStart = `${Math.min(0, innerHeight - hero.value.offsetHeight)}px`);
const nextTop = () => hero.value.nextElementSibling.getBoundingClientRect().top;
// Al bajar, el toro se rompe; al subir, se recompone.
function scroll() {
  const part = 1 - nextTop() / hero.value.offsetHeight;
  if (!showing.value) bull.value.open(Math.round(clamp((part - 0.06) * 1.5) * 100) / 100);
  gone.value = clamp(part * 4).toFixed(2);
  if (part > 0.85) player.value?.pause();
}
// Con el tabulador se puede llegar a la portada cuando el catálogo la tapa.
const uncover = () => nextTop() < innerHeight * 0.6 && scrollTo({ top: 0, behavior: "instant" });

let size;
onMounted(() => {
  if (scrollY < 10) assemble();
  pin();
  scroll();
  size = new ResizeObserver(pin);
  size.observe(hero.value);
  addEventListener("resize", pin);
  addEventListener("scroll", scroll, { passive: true });
  addEventListener("keydown", key);
});
onBeforeUnmount(() => {
  size.disconnect();
  removeEventListener("resize", pin);
  removeEventListener("scroll", scroll);
  removeEventListener("keydown", key);
});
watch(() => props.skill.name, () => hide({ instant: true }), { flush: "pre" });
watch(() => props.skill.name, assemble, { flush: "post" });
</script>

<template>
  <section ref="hero" class="hero" :class="{ 'hero--home': skill.heading, 'has-example': skill.example, 'is-showing': showing }" @focusin="uncover">
    <div class="stage" @click="press">
      <TheBull ref="bull" />
      <template v-if="skill.example">
        <button ref="play" type="button" class="play glass" :style="{ '--gone': gone }" :aria-label="isVideo ? t.playVideo : t.showImage">
          <PlayerIcon :name="isVideo ? 'play' : 'full'" />
        </button>
        <SkillPlayer :key="skill.name" ref="player" :class="{ 'is-in': shown }" :example="skill.example" />
      </template>
    </div>
    <div class="intro">
      <h1 tabindex="-1" :style="{ '--n': longest }"><span v-for="line in lines" :key="line" dir="ltr">{{ line }}</span></h1>
      <p class="summary">{{ skill.summary }}<em v-if="skill.stress"> {{ skill.stress }}</em><template v-if="skill.tech">{{ " " }}<button type="button" class="tech-link" aria-haspopup="dialog" @click="tech.open()">{{ t.tech }}</button></template></p>
      <div v-if="skill.heading" class="actions"><a class="copy go" href="#skills">{{ t.seeSkills }}</a></div>
      <div v-else class="actions">
        <a class="more" href="#skills">{{ t.more }}</a>
        <CopyButton v-if="skill.prompt" :key="skill.name" :prompt="skill.prompt" />
      </div>
      <SkillTech v-if="skill.tech" :key="skill.name" ref="tech" :skill="skill" />
    </div>
  </section>
</template>
