<script setup>
// El ejemplo de una skill. El avance del vídeo es una tira de triángulos, como el toro.
import { computed, ref, useTemplateRef, watch } from "vue";
import { useLang } from "../i18n.js";
import PlayerIcon from "./PlayerIcon.vue";

const props = defineProps({ example: { type: Object, required: true } });
const { t } = useLang();

// El avance va de izquierda a derecha en todos los idiomas: de ahí el dir="ltr" de la
// figura. No pongas un comentario antes de ella: dejaría de recibir la clase is-in.
const PIECES = 28;
const strip = Array.from({ length: PIECES }, (_, i) =>
  i % 2 ? `${i},0 ${i + 2},0 ${i + 1},2` : `${i},2 ${i + 1},0 ${i + 2},2`);

const figure = useTemplateRef("figure");
const video = useTemplateRef("video");
const isVideo = computed(() => props.example.type === "video");
// El prompt necesita la dirección pública; la página lo carga de donde se sirva.
const local = (url) => (url ? new URL(url).pathname : undefined);
const src = computed(() => local(props.example.url));
const paused = ref(true);
const time = ref(0);
const length = ref(0);
const part = computed(() => time.value / length.value || 0);

function read() {
  paused.value = video.value.paused;
  time.value = video.value.currentTime;
  length.value = video.value.duration || 0;
}
// Sin sonido salen los subtítulos. Un navegador puede negarse a empezar con sonido: entonces empieza callado.
const muted = ref(false);
const captions = () => {
  const track = video.value?.textTracks[0];
  if (track) track.mode = muted.value ? "showing" : "hidden";
};
watch([muted, () => props.example.captions], captions, { flush: "post" });
async function play() {
  wanted = true;
  try {
    await video.value?.play();
  } catch (error) {
    if (error.name !== "NotAllowedError" || muted.value) return;
    muted.value = video.value.muted = true;
    video.value.play().catch(() => {});
  }
}
// Safari solo deja sonar lo que arranca en el propio clic, y el toro tarda en abrirse.
let wanted = false;
const unlock = () => {
  wanted = false;
  video.value?.play().then(() => wanted || pause(), () => {});
};
const pause = () => video.value?.pause();
function rewind() {
  if (!video.value) return;
  pause();
  video.value.currentTime = 0;
}
function enlarge() {
  if (document.fullscreenElement) document.exitFullscreen();
  else if (figure.value.requestFullscreen) figure.value.requestFullscreen().catch(() => {});
  else video.value.webkitEnterFullscreen?.(); // iPhone solo amplía el propio vídeo
}

// Si el ratón se queda quieto, el botón de cerrar se aparta para ver el vídeo.
const awake = ref(false);
let idle;
function wake() {
  awake.value = true;
  clearTimeout(idle);
  idle = setTimeout(() => (awake.value = false), 1800);
}

defineExpose({
  play, pause, rewind, unlock,
  toggle: () => (paused.value ? play() : pause()),
  box: () => figure.value.getBoundingClientRect(),
  focus: () => figure.value.querySelector("button").focus({ preventScroll: true }),
});
</script>

<template>
  <figure ref="figure" dir="ltr" :class="{ 'is-awake': awake }" @pointermove="wake" @pointerleave="awake = false">
    <video
      v-if="isVideo" ref="video" :src="src" :poster="local(example.poster)" :aria-label="example.alt" :muted="muted" playsinline :preload="example.preload ?? 'metadata'"
      @play="read" @pause="read" @ended="read" @timeupdate="read" @seeked="read" @loadedmetadata="read(); captions()"
    >
      <track v-if="example.captions" :key="example.captions" kind="captions" :src="local(example.captions)" :srclang="example.lang" :label="t.captions" />
    </video>
    <img v-else :src="src" :alt="example.alt" loading="lazy" />
    <div class="bar" :class="{ 'bar--image': !isVideo }">
      <template v-if="isVideo">
        <button type="button" :aria-label="paused ? t.play : t.pause" @click="paused ? play() : pause()">
          <PlayerIcon :name="paused ? 'play' : 'pause'" />
        </button>
        <div class="track">
          <svg :viewBox="`0 0 ${PIECES + 1} 2`" preserveAspectRatio="none" aria-hidden="true">
            <polygon v-for="(points, i) in strip" :key="i" :points="points" :class="{ 'is-on': i < Math.ceil(part * PIECES) }" />
          </svg>
          <input
            type="range" min="0" max="100" step="1" :value="Math.round(part * 100)" :aria-label="t.progress"
            :aria-valuetext="t.seconds(Math.round(time), Math.round(length))"
            @input="video.currentTime = ($event.target.value / 100) * video.duration"
          />
        </div>
        <button v-if="example.captions" type="button" :aria-label="muted ? t.unmute : t.mute" @click="muted = !muted">
          <PlayerIcon :name="muted ? 'mute' : 'sound'" />
        </button>
        <button type="button" :aria-label="t.enlarge" @click="enlarge"><PlayerIcon name="full" /></button>
      </template>
      <!-- Con el dedo, el cierre está siempre en la barra; con ratón, sale en el centro. -->
      <button type="button" class="close close--bar" :aria-label="t.closeExample"><PlayerIcon name="close" /></button>
    </div>
    <button type="button" class="close glass" :aria-label="t.closeExample"><PlayerIcon name="close" /></button>
  </figure>
</template>
