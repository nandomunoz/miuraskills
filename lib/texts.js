// The text files of the site: a Markdown copy of every page and llms.txt for AI
// assistants, and the sitemap for search engines.
import { site, siteUrl } from "../site.config.js";
import { TEXTS, localize, pathTo } from "../src/i18n.js";
import { markdownUrl, urlIn } from "../src/seo.js";

const plain = (html) => html.replace(/<code[^>]*>(.*?)<\/code>/g, "`$1`").replace(/<[^>]+>/g, "");
const heading = ({ name, headline }) => `/${name}${headline ? `: ${headline}` : ""}`;

function skillPage(skill, lang, t) {
  const { use, licence, collection, licences, dependencies } = skill.tech;
  const item = ({ name, licence: its, note, url, optional }) =>
    `- ${url ? `[${name}](${url})` : name}${optional ? ` (${t.optional})` : ""}: ${its}${note ? `. ${note}` : ""}`;
  const own = licence && item({ name: t.thisSkill, licence, note: collection && t.partOf(collection), url: `${site.repo}/blob/main/skills/${skill.name}/LICENSE` });
  return [
    `# ${heading(skill)}`, skill.summary,
    ...(use ? [`## ${t.use}`, use] : []),
    ...(skill.example?.transcript ? [`## ${t.example}`, `[${skill.example.alt}](${skill.example.url})`, skill.example.transcript] : []),
    `## ${t.install}`, "````text\n" + skill.prompt + "\n````",
    `## ${t.licences}`, [own, ...(licences ?? []).map(item)].filter(Boolean).join("\n") || t.unknown,
    `## ${t.dependencies}`, dependencies?.map(item).join("\n") || (dependencies ? t.noDependencies : t.unknown),
    `${site.name}: ${urlIn(lang)}`,
  ].join("\n\n") + "\n";
}

function homePage(skills, lang, t) {
  return [
    `# ${t.homeTitle}`, t.tagline.join(": "), t.homeDescription,
    `## ${t.all}`, skills.map((skill) => `- [/${skill.name}](${markdownUrl(lang, skill.name)}): ${skill.summary}`).join("\n"),
    `## ${t.faq}`, ...t.questions.flatMap(([question, answer]) => [`### ${question}`, plain(answer)]),
    `## ${t.about}`, ...t.aboutText,
  ].join("\n\n") + "\n";
}

// See https://llmstxt.org/
function llms(skills, t) {
  return [
    `# ${site.name}`, `> ${t.homeDescription}`,
    `${plain(t.questions[0][1])} To install a skill, follow the prompt on its page. The skills answer in Spanish unless the user asks for another language.`,
    "## Skills", skills.map((skill) => `- [${heading(skill)}](${markdownUrl("en", skill.name)}): ${skill.summary}`).join("\n"),
    "## Site", [
      `- [Home page and FAQ](${markdownUrl("en")})`,
      `- [Source code](${site.repo}): the skills and the site, MIT licence`,
      `- [Everything in one file](${siteUrl("llms-full.txt")})`,
    ].join("\n"),
    "## Optional", site.langs.filter((lang) => lang !== "en").map((lang) => `- [${TEXTS[lang].homeTitle}](${markdownUrl(lang)})`).join("\n"),
  ].join("\n\n") + "\n";
}

function sitemap(skills) {
  const newest = skills.map(({ date }) => date).sort().at(-1);
  const pages = [{ name: "", date: newest }, ...skills];
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...site.langs.flatMap((lang) => pages.map(({ name, date }) => [
      `  <url><loc>${urlIn(lang, name)}</loc>`,
      date && `<lastmod>${date}</lastmod>`,
      ...[...site.langs, "x-default"].map((code) =>
        `<xhtml:link rel="alternate" hreflang="${code}" href="${urlIn(code === "x-default" ? site.langs[0] : code, name)}"/>`),
      "</url>",
    ].filter(Boolean).join(""))),
    "</urlset>", "",
  ].join("\n");
}

// Path of each file, from the root of the site, and its content.
export function textFiles(skills) {
  const files = { "sitemap.xml": sitemap(skills) };
  for (const lang of site.langs) {
    const t = TEXTS[lang];
    const all = skills.map((skill) => localize(skill, lang));
    const folder = pathTo(lang).slice(1);
    files[`${folder}index.md`] = homePage(all, lang, t);
    for (const skill of all) files[`${folder}${skill.name}.md`] = skillPage(skill, lang, t);
    if (lang === "en") {
      files["llms.txt"] = llms(all, t);
      files["llms-full.txt"] = [files["en/index.md"], ...all.map(({ name }) => files[`en/${name}.md`])].join("\n---\n\n");
    }
  }
  return files;
}
