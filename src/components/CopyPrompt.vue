<script setup>
import { onBeforeUnmount, ref, useTemplateRef } from "vue";
import AppIcon from "./AppIcon.vue";

const props = defineProps({ prompt: { type: String, required: true } });

const field = useTemplateRef("field");
const copied = ref(false);
const message = ref("");
let timer;

async function copy() {
  clearTimeout(timer);
  try {
    await navigator.clipboard.writeText(props.prompt);
    copied.value = true;
    message.value = "Copiado. Ahora pégalo en tu LLM.";
  } catch {
    // No permission, or not a secure page: leave the text ready to copy by hand.
    copied.value = false;
    field.value.focus();
    field.value.select();
    message.value = "Tu navegador no lo ha permitido. El prompt está seleccionado: cópialo a mano.";
  }
  timer = setTimeout(() => {
    copied.value = false;
    message.value = "";
  }, 5000);
}

onBeforeUnmount(() => clearTimeout(timer));
</script>

<template>
  <div class="panel">
    <label class="panel-label" for="prompt">Prompt para instalarla</label>
    <textarea id="prompt" ref="field" class="panel-prompt" :value="prompt" readonly spellcheck="false" />
    <div class="panel-actions">
      <p class="panel-status" role="status">{{ message }}</p>
      <button class="luz-btn luz-btn--primary luz-btn--lg copy-btn" type="button" @click="copy">
        <AppIcon :name="copied ? 'check' : 'copy'" />{{ copied ? "Copiado" : "Copiar prompt" }}
      </button>
    </div>
  </div>
</template>
