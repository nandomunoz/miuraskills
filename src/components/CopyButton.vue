<script setup>
import { onBeforeUnmount, ref } from "vue";
import { useLang } from "../i18n.js";
import { say } from "../say.js";

defineOptions({ inheritAttrs: false });
const props = defineProps({ prompt: { type: String, required: true } });
const { t } = useLang();
const state = ref("copy"); // copy, copied, notCopied
const byHand = ref(false);
let timer;

async function copy() {
  clearTimeout(timer);
  try {
    await navigator.clipboard.writeText(props.prompt);
    state.value = "copied";
    byHand.value = false;
  } catch {
    // Sin permiso, o en una página no segura: el texto sale para copiarlo a mano.
    state.value = "notCopied";
    byHand.value = true;
  }
  say(state.value === "copied" ? t.value.copiedSay : t.value.notCopiedSay);
  timer = setTimeout(() => {
    state.value = "copy";
    say("");
  }, 2500);
}
onBeforeUnmount(() => clearTimeout(timer));
</script>

<template>
  <button type="button" class="copy" v-bind="$attrs" @click="copy">{{ t[state] }}</button>
  <pre v-if="byHand" tabindex="0" dir="auto">{{ prompt }}</pre>
</template>
