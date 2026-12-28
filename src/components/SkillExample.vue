<script setup>
defineProps({ example: { type: Object, required: true } });
</script>

<template>
  <figure class="panel">
    <figcaption class="panel-label">Ejemplo</figcaption>
    <div class="panel-media">
      <video v-if="example.type === 'video'" :src="example.src" :aria-label="example.alt" controls muted loop playsinline preload="metadata" />
      <img v-else :src="example.src" :alt="example.alt" />
    </div>
  </figure>
</template>
