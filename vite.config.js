import { rename, rm } from "node:fs/promises";
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import { skillsPlugin } from "./lib/vite-plugin-skills.js";
import { site } from "./site.config.js";

export default defineConfig({
  base: site.base,
  plugins: [
    // <search> is an HTML element that Vue does not know yet.
    vue({ template: { compilerOptions: { isCustomElement: (tag) => tag === "search" } } }),
    skillsPlugin(),
  ],
  ssgOptions: {
    dirStyle: "nested",
    // GitHub Pages serves /404.html for any address it does not know.
    async onFinished() {
      await rename("dist/404/index.html", "dist/404.html");
      await rm("dist/404", { recursive: true });
    },
  },
});
