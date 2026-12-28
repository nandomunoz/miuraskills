// Lo que leen los buscadores y los asistentes de IA: datos estructurados de schema.org.
import { site, siteUrl } from "../site.config.js";
import { pathTo } from "./i18n.js";

export const urlIn = (lang, name) => siteUrl(pathTo(lang, name).slice(1));
export const markdownUrl = (lang, name) => siteUrl(`${pathTo(lang).slice(1)}${name || "index"}.md`);
// Las hace `npm run cards`.
export const cardUrl = (lang, name) => siteUrl(`cards/${lang}/${name || "home"}.jpg`);

// La misma persona que describe nandomunoz.com: el @id une los dos sitios.
const AUTHOR = {
  "@type": "Person", "@id": "https://nandomunoz.com/#person", name: "Nando Muñoz", url: "https://nandomunoz.com/",
  sameAs: ["https://github.com/nandomunoz", "https://x.com/soynandomunoz", "https://www.linkedin.com/in/nandovejer"],
};
const ref = ({ "@id": id }) => ({ "@id": id });
const plain = (html) => html.replace(/<[^>]+>/g, "");

const skillNode = (skill, lang) => ({
  "@type": "SoftwareSourceCode", "@id": `${urlIn(lang, skill.name)}#skill`,
  name: `/${skill.name}`, description: skill.summary, url: urlIn(lang, skill.name),
  codeRepository: `${site.repo}/tree/main/skills/${skill.name}`,
  license: `${site.repo}/blob/main/skills/${skill.name}/LICENSE`,
  isAccessibleForFree: true, runtimePlatform: "Claude Code", keywords: skill.tags.join(", "),
  image: cardUrl(lang, skill.name), author: ref(AUTHOR), isPartOf: { "@id": siteUrl("#website") },
  ...(skill.date && { datePublished: skill.date }),
});

export function structuredData({ lang, t, name, skill, skills }) {
  const page = urlIn(lang, name);
  const website = {
    "@type": "WebSite", "@id": siteUrl("#website"), url: siteUrl(), name: site.name, description: t.homeDescription,
    inLanguage: site.langs, author: ref(AUTHOR), publisher: ref(AUTHOR),
  };
  const own = name
    ? [
        skillNode(skill, lang),
        {
          "@type": "WebPage", "@id": page, url: page, name: `/${name}`, inLanguage: lang,
          isPartOf: ref(website), mainEntity: { "@id": `${page}#skill` },
        },
        {
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: site.name, item: urlIn(lang) },
            { "@type": "ListItem", position: 2, name: `/${name}`, item: page },
          ],
        },
        ...(skill.example?.type === "video" && skill.date
          ? [{
              "@type": "VideoObject", name: skill.headline ? `/${name}: ${skill.headline}` : `/${name}`, description: skill.example.alt,
              contentUrl: skill.example.url, thumbnailUrl: skill.example.poster || cardUrl(lang, name), uploadDate: `${skill.date}T00:00:00+00:00`, inLanguage: skill.example.lang,
              ...(skill.example.transcript && { transcript: skill.example.transcript }),
            }]
          : []),
      ]
    : [
        {
          "@type": "CollectionPage", "@id": page, url: page, name: t.homeTitle, description: t.homeDescription, inLanguage: lang,
          isPartOf: ref(website),
          mainEntity: {
            "@type": "ItemList",
            itemListElement: skills.map((one, i) => ({ "@type": "ListItem", position: i + 1, url: urlIn(lang, one.name), name: `/${one.name}` })),
          },
        },
        {
          "@type": "FAQPage", "@id": `${page}#faq`, inLanguage: lang,
          mainEntity: t.questions.map(([question, answer]) => ({
            "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: plain(answer) },
          })),
        },
      ];
  // El < se escapa para que ningún texto pueda cerrar la etiqueta <script>.
  return JSON.stringify({ "@context": "https://schema.org", "@graph": [website, AUTHOR, ...own] }).replaceAll("<", "\\" + "u003c");
}
