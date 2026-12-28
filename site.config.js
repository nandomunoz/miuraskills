// The one place that knows where the site lives. The copied prompts, the
// canonical links and the sitemap are all built from it.
export const site = {
  name: "miuraskills",
  description:
    "Skills para agentes de IA. Copia un prompt, pégalo en tu LLM y él te instala la skill.",
  origin: "https://nandomunoz.com",
  base: "/miuraskills/",
  repo: "https://github.com/nandomunoz/miuraskills",
};

export const siteUrl = (path = "") => new URL(path, site.origin + site.base).href;
