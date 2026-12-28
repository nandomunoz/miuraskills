import { ref } from "vue";

const KEY = "miuraskills-mode";
const MODES = ["dark", "light", "high-contrast"];
export const mode = ref("dark");

// El script de index.html ya ha pintado el modo correcto: se lee de ahí.
export const readMode = () => (mode.value = document.documentElement.dataset.mode);
export const modeAfter = (now) => MODES[(MODES.indexOf(now) + 1) % MODES.length];

export function changeMode() {
  mode.value = modeAfter(mode.value);
  document.documentElement.dataset.mode = mode.value;
  try {
    localStorage.setItem(KEY, mode.value);
  } catch {
    // Sin almacenamiento, el modo vale para esta visita.
  }
}
