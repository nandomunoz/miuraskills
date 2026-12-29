// The one place that knows where the site lives. The copied prompts, the
// canonical links and the sitemap are all built from it.
export const site = {
  name: "miuraskills",
  description:
    "Skills para agentes de IA. Copia un prompt, pégalo en tu LLM y él te instala la skill.",
  origin: "https://nandomunoz.com",
  base: "/miuraskills/",
  // El primero es el de partida y va sin prefijo. Sus textos están en src/i18n.js.
  langs: ["es", "en", "ar"],
  repo: "https://github.com/nandomunoz/miuraskills",
  // Token de Cloudflare Web Analytics: es público, va en el HTML. Vacío, no se mide nada.
  analytics: "55fcee8c36a04be1a109143abdf4fd49",
};

export const siteUrl = (path = "") => new URL(path, site.origin + site.base).href;
