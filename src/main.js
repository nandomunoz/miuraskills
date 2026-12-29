import { ViteSSG } from "vite-ssg";
import { skills } from "virtual:skills";
import "@fontsource-variable/hanken-grotesk/wght.css";
import "@fontsource-variable/hanken-grotesk/wght-italic.css";
import "@fontsource-variable/jetbrains-mono/wght.css";
import "@fontsource-variable/readex-pro/wght.css";
import "@luz-ds/tokens/tokens.css";
import "@luz-ds/core/base.css";
import "@luz-ds/core/components/skip-link.css";
import "./css/theme-miura.css";
import "./css/app.css";
import App from "./App.vue";
import SkillPage from "./pages/SkillPage.vue";
import { LANGS, pathTo } from "./i18n.js";

// Solo en la web publicada: en desarrollo, la caché estorba.
if (import.meta.env.PROD && !import.meta.env.SSR) navigator.serviceWorker?.register(`${import.meta.env.BASE_URL}sw.js`);

// Una ruta de verdad por skill e idioma: cada una acaba en su propio HTML.
const page = (lang, name) => ({ path: pathTo(lang, name), component: SkillPage, props: { name }, meta: { lang, name } });
const missing = { component: SkillPage, props: { missing: true }, meta: { lang: "es", name: "" } };
const routes = [
  ...Object.keys(LANGS).flatMap((lang) => ["", ...skills.map(({ name }) => name)].map((name) => page(lang, name))),
  { path: "/404", ...missing },
  { path: "/:path(.*)*", ...missing },
];

export const createApp = ViteSSG(App, {
  routes,
  base: import.meta.env.BASE_URL,
  scrollBehavior(to, from, saved) {
    if (saved) return saved;
    if (to.hash) return { el: to.hash };
    // Al cambiar de idioma, la página se queda donde estaba.
    if (to.meta.lang !== from.meta.lang && to.meta.name === from.meta.name) return false;
    return { top: 0, behavior: "instant" };
  },
});
