import { ViteSSG } from "vite-ssg";
import { skills } from "virtual:skills";
import "@luz-ds/tokens/tokens.css";
import "@luz-ds/core/base.css";
import "@luz-ds/core/components/button.css";
import "@luz-ds/core/components/tag.css";
import "@luz-ds/core/components/skip-link.css";
import "./css/theme-azul.css";
import "./css/app.css";
import App from "./App.vue";
import SkillPage from "./pages/SkillPage.vue";
import NotFound from "./pages/NotFound.vue";

const routes = [
  { path: "/", component: SkillPage },
  // One real route per skill, so the build writes one HTML file for each.
  ...skills.map(({ name }) => ({ path: `/${name}/`, component: SkillPage, props: { name } })),
  { path: "/404", component: NotFound },
  { path: "/:path(.*)*", component: NotFound },
];

export const createApp = ViteSSG(App, {
  routes,
  base: import.meta.env.BASE_URL,
  scrollBehavior(to, from, saved) {
    if (saved) return saved;
    if (to.hash) return { el: to.hash };
    return { top: 0, behavior: "instant" };
  },
});
