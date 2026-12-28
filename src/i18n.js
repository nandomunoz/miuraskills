// Textos de la página en cada idioma. El español es el de partida y no lleva
// prefijo en la dirección: /illo/ y /en/illo/.
import { computed } from "vue";
import { useRoute } from "vue-router";

export const LANGS = { es: "Español", en: "English" };
export const LOCALES = { es: "es_ES", en: "en_GB" };
export const pathTo = (lang, name = "") => `${lang === "es" ? "" : `/${lang}`}/${name ? `${name}/` : ""}`;

const TEXTS = {
  es: {
    home: "miuraskills, inicio", site: "Sitio", language: "Idioma", mode: (now, next) => `Modo de color: ${now}. Cambiar a ${next}`,
    modes: { dark: "oscuro", light: "claro", "high-contrast": "alto contraste" }, skip: "Saltar al contenido",
    homeTitle: "miuraskills: instala una skill con un prompt",
    homeDescription: "Skills para agentes de IA. Copia un prompt, pégalo en tu LLM y él te instala la skill.",
    missingTitle: "Página no encontrada", missing: "Esta página no existe. Puede que la skill haya cambiado de nombre: búscala aquí abajo.",
    count: (n) => `${n} ${n === 1 ? "skill" : "skills"}`,
    more: "Ver más skills", copy: "Copiar prompt", copied: "Copiado", notCopied: "No se ha podido",
    copiedSay: "Prompt copiado. Pégalo en tu LLM.", notCopiedSay: "No se ha podido copiar. Selecciona el texto que ha aparecido.",
    playVideo: "Ver el ejemplo en vídeo", showImage: "Ver el ejemplo", closeExample: "Cerrar el ejemplo y volver al toro",
    progress: "Avance del vídeo", enlarge: "Ampliar el vídeo", play: "Reproducir el vídeo", pause: "Pausar el vídeo",
    seconds: (a, b) => `${a} de ${b} segundos`,
    all: "Todas las skills", search: "Buscar", searchLabel: "Buscar skills", filter: "Filtrar por etiqueta", every: "Todas", chosen: "Skill elegida",
    page: "Ver la ficha", copyOf: (c) => `Copiar prompt de ${c}`, pageOf: (c) => `Ver la ficha de ${c}`,
    none: "Ninguna skill coincide con esa búsqueda.", made: "Diseño con LUZ", licence: "Licencia MIT", faq: "Preguntas frecuentes",
    questions: [
      ["¿Qué es una skill?", "Una carpeta con instrucciones que tu agente de IA lee cuando las necesita. Le enseña a hacer una tarea concreta, siempre de la misma manera."],
      ["¿Cómo la instalo?", "Pulsa «Copiar prompt», pégalo en tu agente y envíalo. Él descarga los archivos, los guarda en su carpeta de skills y te explica cómo se usa."],
      ["¿Con qué agentes funciona?", "Con los que usan carpetas de skills y pueden guardar archivos en tu ordenador, como Claude Code. Un chat que solo contesta con texto no puede instalarlas."],
      ["¿En qué idioma responden?", "En español, salvo que pidas otro. Las instrucciones de dentro están escritas en inglés."],
      ["¿Puedo ver qué hace antes de instalarla?", "Sí. El prompt dice qué archivos se van a descargar, o enlaza la lista si son muchos, y puedes leerlos todos en GitHub. Si ya tienes una skill con ese nombre, el agente te pregunta antes de reemplazarla."],
      ["¿Cómo la quito?", "Borra su carpeta. En Claude Code está en <code>~/.claude/skills/</code>, con el nombre de la skill."],
      ["¿Cuánto cuesta?", "Nada: las skills son gratis y tienen licencia MIT. Si una usa piezas de otros, su carpeta dice con qué licencia. Tu agente sí puede tener su propio precio."],
    ],
  },
  en: {
    home: "miuraskills, home", site: "Site", language: "Language", mode: (now, next) => `Colour mode: ${now}. Switch to ${next}`,
    modes: { dark: "dark", light: "light", "high-contrast": "high contrast" }, skip: "Skip to content",
    homeTitle: "miuraskills: install a skill with one prompt",
    homeDescription: "Skills for AI agents. Copy a prompt, paste it into your LLM and it installs the skill for you.",
    missingTitle: "Page not found", missing: "This page does not exist. The skill may have a new name: look for it below.",
    count: (n) => `${n} ${n === 1 ? "skill" : "skills"}`,
    more: "See more skills", copy: "Copy prompt", copied: "Copied", notCopied: "Could not copy",
    copiedSay: "Prompt copied. Paste it into your LLM.", notCopiedSay: "Could not copy. Select the text that has appeared.",
    playVideo: "Watch the example", showImage: "See the example", closeExample: "Close the example and go back to the bull",
    progress: "Video progress", enlarge: "Enlarge the video", play: "Play the video", pause: "Pause the video",
    seconds: (a, b) => `${a} of ${b} seconds`,
    all: "All the skills", search: "Search", searchLabel: "Search skills", filter: "Filter by tag", every: "All", chosen: "Chosen skill",
    page: "See its page", copyOf: (c) => `Copy prompt for ${c}`, pageOf: (c) => `See the page of ${c}`,
    none: "No skill matches that search.", made: "Designed with LUZ", licence: "MIT licence", faq: "Frequently asked questions",
    questions: [
      ["What is a skill?", "A folder of instructions that your AI agent reads when it needs them. It teaches the agent to do one task, the same way every time."],
      ["How do I install one?", "Press “Copy prompt”, paste it into your agent and send it. The agent downloads the files, saves them in its skills folder and tells you how to use the skill."],
      ["Which agents does it work with?", "Those that use skills folders and can save files on your computer, such as Claude Code. A chat that only answers with text cannot install them."],
      ["Which language do they answer in?", "Spanish, unless you ask for another one. The instructions inside are written in English."],
      ["Can I see what it does before I install it?", "Yes. The prompt says which files it will download, or links to the list if there are many, and you can read them all on GitHub. If you already have a skill with that name, the agent asks before replacing it."],
      ["How do I remove one?", "Delete its folder. In Claude Code it is in <code>~/.claude/skills/</code>, under the name of the skill."],
      ["How much does it cost?", "Nothing: the skills are free, under the MIT licence. If one uses other people’s work, its folder says under which licence. Your agent may have its own price."],
    ],
  },
};

// Las etiquetas se escriben en español en cada skill. Si falta una aquí, sale tal cual.
const TAGS = {
  en: { animación: "animation", código: "code", entrevista: "interview", escritura: "writing", explicar: "explaining", planificación: "planning", público: "audience", revisión: "review", vídeo: "video" },
};

export const localize = (skill, lang) =>
  lang === "es" ? skill : { ...skill, ...skill[lang], tags: skill.tags.map((tag) => TAGS[lang][tag] ?? tag) };

// El idioma de la página lo dice su ruta.
export function useLang() {
  const route = useRoute();
  const lang = computed(() => route.meta.lang ?? "es");
  return {
    lang,
    t: computed(() => TEXTS[lang.value]),
    to: (name) => pathTo(lang.value, name),
  };
}
