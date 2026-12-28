import { ref } from "vue";

// Lo último que ha pasado, para quien usa un lector de pantalla. Lo pinta App.vue.
export const said = ref("");
export const say = (text) => (said.value = text);
