// Reads skills/<name>/ and turns each folder into the data of its page.
// Runs at build time only: nothing here reaches the browser.
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join, extname } from "node:path";
import { parse } from "yaml";
import { siteUrl } from "../site.config.js";

const NAME = /^[a-z0-9]+(-[a-z0-9]+)*$/;
// Paths of the site itself, which a skill's page would overwrite.
const RESERVED = new Set(["skills", "assets", "404", "en"]);
const IMAGES = new Set([".webp", ".png", ".jpg", ".jpeg", ".gif", ".avif", ".svg"]);
const VIDEOS = new Set([".mp4", ".webm"]);
// Above this many files the prompt points at files.json instead of listing them.
const MAX_LISTED_FILES = 12;

export function parseFrontmatter(source) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(source.trimStart());
  if (!match) throw new Error("SKILL.md must start with a frontmatter block (--- … ---)");
  const data = parse(match[1]);
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new Error("the frontmatter is not a list of fields");
  }
  return data;
}

// Every file of the skill, as sorted POSIX paths. Hidden files, symlinks and
// node_modules never get published.
export function listFiles(dir, prefix = "") {
  return readdirSync(join(dir, prefix), { withFileTypes: true })
    .filter((entry) => !entry.name.startsWith(".") && entry.name !== "node_modules")
    .flatMap((entry) => {
      const path = prefix ? `${prefix}/${entry.name}` : entry.name;
      if (entry.isDirectory()) return listFiles(dir, path);
      return entry.isFile() ? [path] : [];
    })
    .sort();
}

export const fileUrl = (name, path) =>
  siteUrl(["skills", name, ...path.split("/")].map(encodeURIComponent).join("/"));

export function buildPrompt(name, files, lang = "es") {
  if (lang === "en") return buildEnglishPrompt(name, files);
  const download =
    files.length > MAX_LISTED_FILES
      ? [
          `2. Lee ${fileUrl(name, "files.json")} y descarga en esa carpeta los ${files.length} archivos de la lista, cada uno en su "path".`,
        ]
      : [
          "2. Descarga estos archivos en esa carpeta, con las mismas rutas:",
          ...files.map((path) => `   - ${path}: ${fileUrl(name, path)}`),
        ];
  return [
    `Instálame la skill "${name}".`,
    "",
    `1. Crea una carpeta llamada ${name} dentro de tu carpeta de skills. En Claude Code es ~/.claude/skills/${name}/; en otro agente, usa la equivalente. Si ya existe, pregúntame antes de reemplazarla.`,
    ...download,
    "   Guárdalos tal cual (con curl, por ejemplo): no los resumas, traduzcas ni reescribas.",
    "3. Lee SKILL.md y dime en una o dos frases, en español, qué hace la skill y cómo se usa.",
  ].join("\n");
}

function buildEnglishPrompt(name, files) {
  const download =
    files.length > MAX_LISTED_FILES
      ? [
          `2. Read ${fileUrl(name, "files.json")} and download into that folder the ${files.length} files it lists, each one at its "path".`,
        ]
      : [
          "2. Download these files into that folder, with the same paths:",
          ...files.map((path) => `   - ${path}: ${fileUrl(name, path)}`),
        ];
  return [
    `Install the "${name}" skill for me.`,
    "",
    `1. Create a folder called ${name} inside your skills folder. In Claude Code it is ~/.claude/skills/${name}/; in another agent, use its equivalent. If it already exists, ask me before replacing it.`,
    ...download,
    "   Save them exactly as they are (with curl, for example): do not summarise, translate or rewrite them.",
    "3. Read SKILL.md and tell me in one or two sentences, in English, what the skill does and how to use it. The skill answers in Spanish unless I ask for another language: tell me how to ask for English.",
  ].join("\n");
}

const titleFrom = (name) =>
  name.split("-").map((word) => word[0].toUpperCase() + word.slice(1)).join(" ");

const toTags = (value) =>
  (Array.isArray(value) ? value : String(value ?? "").split(","))
    .map((tag) => String(tag).trim().toLowerCase())
    .filter(Boolean);

function toDate(value) {
  if (value == null) return "";
  const text = value instanceof Date ? value.toISOString().slice(0, 10) : String(value);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text) || Number.isNaN(Date.parse(text))) {
    throw new Error(`date must be YYYY-MM-DD, not "${text}"`);
  }
  return text;
}

function readExample(name, path, alt, files) {
  if (!path) return null;
  if (!files.includes(path)) throw new Error(`example "${path}" is not in the folder`);
  const ext = extname(path).toLowerCase();
  const type = IMAGES.has(ext) ? "image" : VIDEOS.has(ext) ? "video" : null;
  if (!type) throw new Error(`example "${path}" is not an image or a video`);
  if (!alt) throw new Error("example needs an example-alt that says what it shows");
  return { type, alt: String(alt), path, url: fileUrl(name, path) };
}

export function readSkill(root, name) {
  if (!NAME.test(name)) throw new Error("the folder name must be lowercase words joined by hyphens");
  if (RESERVED.has(name)) throw new Error(`"${name}" is a path of the site: pick another name`);
  const dir = join(root, name);
  if (!existsSync(join(dir, "SKILL.md"))) throw new Error("there is no SKILL.md");

  const front = parseFrontmatter(readFileSync(join(dir, "SKILL.md"), "utf8"));
  if (front.name !== name) throw new Error(`name is "${front.name}" but the folder is "${name}"`);
  if (!front.description) throw new Error("description is missing");

  // The site's own fields live in `metadata`, where the Agent Skills format
  // allows extra keys; at the top level they work too.
  const meta = { ...front, ...front.metadata };
  const all = listFiles(dir);
  if (all.includes("files.json")) throw new Error("files.json is generated: rename yours");
  const example = readExample(name, meta.example, meta["example-alt"], all);
  // The example is for the page, not for the person who installs the skill.
  const files = all.filter((path) => path !== example?.path);

  return {
    name,
    title: String(meta.title || titleFrom(name)),
    summary: String(meta.summary || front.description).trim(),
    tags: toTags(meta.tags),
    date: toDate(meta.date),
    featured: String(meta.featured) === "true",
    example,
    files,
    prompt: buildPrompt(name, files),
    // What changes on the English page. `description` is already in English.
    en: {
      title: String(meta["title-en"] || meta.title || titleFrom(name)),
      summary: String(meta["summary-en"] || front.description).trim(),
      example: example && { ...example, alt: String(meta["example-alt-en"] || example.alt) },
      prompt: buildPrompt(name, files, "en"),
    },
  };
}

// All the skills: the featured one first, then newest first. Folders that start with "_" or "." are ignored.
export function readSkills(root) {
  const errors = [];
  const skills = readdirSync(root, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !/^[_.]/.test(entry.name))
    .flatMap(({ name }) => {
      try {
        return [readSkill(root, name)];
      } catch (error) {
        errors.push(`  skills/${name}: ${error.message}`);
        return [];
      }
    });
  if (errors.length) throw new Error(`These skills need a fix:\n${errors.join("\n")}`);
  if (!skills.length) throw new Error("There are no skills in skills/: add one first");
  return skills.sort((a, b) => b.featured - a.featured || b.date.localeCompare(a.date) || a.title.localeCompare(b.title));
}

// The skill of the home page: the one marked as featured, or else the newest.
export const pickFeatured = (skills) => skills.find((skill) => skill.featured) ?? skills[0];
