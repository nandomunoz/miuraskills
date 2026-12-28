<script setup>
// El ejemplo de una skill. El avance del vídeo es una tira de triángulos, como el toro.
import { computed, ref, useTemplateRef } from "vue";
import { useLang } from "../i18n.js";
import PlayerIcon from "./PlayerIcon.vue";

const props = defineProps({ example: { type: Object, required: true } });
const { t } = useLang();

const PIECES = 28;
const strip = Array.from({ length: PIECES }, (_, i) =>
  i % 2 ? `${i},0 ${i + 2},0 ${i + 1},2` : `${i},2 ${i + 1},0 ${i + 2},2`);

const figure = useTemplateRef("figure");
const video = useTemplateRef("video");
const isVideo = computed(() => props.example.type === "video");
// El prompt necesita la dirección pública; la página lo carga de donde se sirva.
const src = computed(() => new URL(props.example.url).pathname);
const paused = ref(true);
const time = ref(0);
const length = ref(0);
const part = computed(() => time.value / length.value || 0);

function read() {
  paused.value = video.value.paused;
  time.value = video.value.currentTime;
  length.value = video.value.duration || 0;
}
const play = () => video.value?.play().catch(() => {});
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
  play, pause, rewind,
  box: () => figure.value.getBoundingClientRect(),
  focus: () => figure.value.querySelector("button").focus({ preventScroll: true }),
});
</script>

<template>
  <figure ref="figure" :class="{ 'is-awake': awake }" @pointermove="wake" @pointerleave="awake = false">
    <video
      v-if="isVideo" ref="video" :src="src" :aria-label="example.alt" muted playsinline preload="metadata"
      @play="read" @pause="read" @ended="read" @timeupdate="read" @seeked="read" @loadedmetadata="read"
    />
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
        <button type="button" :aria-label="t.enlarge" @click="enlarge"><PlayerIcon name="full" /></button>
      </template>
      <!-- Con el dedo, el cierre está siempre en la barra; con ratón, sale en el centro. -->
      <button type="button" class="close close--bar" :aria-label="t.closeExample"><PlayerIcon name="close" /></button>
    </div>
    <button type="button" class="close glass" :aria-label="t.closeExample"><PlayerIcon name="close" /></button>
  </figure>
</template>
