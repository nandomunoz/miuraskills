import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { buildPrompt, parseFrontmatter, readSkills } from "../lib/skills.js";
import { site } from "../site.config.js";
import { LANGS, TAGS, TEXTS } from "../src/i18n.js";
import { filterSkills } from "../src/search.js";

function folder(files) {
  const root = mkdtempSync(join(tmpdir(), "miuraskills-"));
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  return root;
}
const skill = (name, extra = "") => `---\nname: ${name}\ndescription: Does ${name}.\n${extra}---\nText\n`;

test("the skills of the repository are valid", () => {
  assert.ok(readSkills(resolve("skills")).length > 0);
});

test("every skill of the repository carries its licence", () => {
  for (const { name, files } of readSkills(resolve("skills"))) {
    assert.ok(files.includes("LICENSE"), `skills/${name} has no LICENSE`);
    const front = parseFrontmatter(readFileSync(resolve("skills", name, "SKILL.md"), "utf8"));
    assert.ok(front.license, `skills/${name} does not say its license`);
  }
});

test("a skill with only a name and a description works", () => {
  const [only] = readSkills(folder({ "my-skill/SKILL.md": skill("my-skill") }));
  assert.equal(only.title, "My Skill");
  assert.equal(only.summary, "Does my-skill.");
  assert.deepEqual(only.files, ["SKILL.md"]);
  assert.equal(only.example, null);
});

test("every skill of the repository says its licences and dependencies", () => {
  for (const { name, tech } of readSkills(resolve("skills"))) {
    assert.ok(tech.licence && tech.licences && tech.dependencies, `skills/${name} needs a tech.yaml with licences and dependencies`);
  }
});

test("every language has all the texts of the site", () => {
  assert.deepEqual(Object.keys(LANGS), site.langs);
  for (const lang of site.langs) {
    assert.deepEqual(Object.keys(TEXTS[lang]).sort(), Object.keys(TEXTS.es).sort(), lang);
    assert.equal(TEXTS[lang].questions.length, TEXTS.es.questions.length, lang);
    assert.equal(TEXTS[lang].aboutText.length, TEXTS.es.aboutText.length, lang);
  }
});

test("the home video is there in every language, for computers and for phones", () => {
  for (const lang of site.langs) for (const file of [".mp4", ".vtt", "-v.mp4", "-v.vtt"]) assert.ok(existsSync(resolve("public/portada", lang + file)), `public/portada/${lang}${file} is missing`);
});

test("every skill of the repository is translated", () => {
  for (const { name, tags } of readSkills(resolve("skills"))) {
    const { metadata } = parseFrontmatter(readFileSync(resolve("skills", name, "SKILL.md"), "utf8"));
    const tech = readFileSync(resolve("skills", name, "tech.yaml"), "utf8");
    const count = (key) => tech.match(new RegExp(`^ *${key}:`, "gm"))?.length ?? 0;
    assert.equal(count("use"), 1, `skills/${name}/tech.yaml does not say how to use the skill`);
    for (const lang of site.langs.slice(1)) {
      assert.ok(metadata[`summary-${lang}`], `skills/${name} has no summary-${lang}`);
      if (metadata.example) assert.ok(metadata[`example-alt-${lang}`], `skills/${name} has no example-alt-${lang}`);
      for (const tag of tags) assert.ok(TAGS[lang][tag], `the tag "${tag}" has no ${lang} translation in src/i18n.js`);
      for (const key of ["use", "note"]) assert.equal(count(`${key}-${lang}`), count(key), `skills/${name}/tech.yaml: a ${key} has no ${lang}`);
    }
  }
});

// Solo se libra una skill de otros, que lo dice con `vendor` en su metadata.
test("every skill says that it belongs to miuraskills, unless it is a vendor's", () => {
  for (const name of ["_template", ...readSkills(resolve("skills")).map((one) => one.name)]) {
    const source = readFileSync(resolve("skills", name, "SKILL.md"), "utf8");
    const { metadata } = parseFrontmatter(source);
    if (metadata?.vendor) continue;
    assert.equal(metadata?.collection, "miuraskills", `skills/${name} needs "collection: miuraskills" in metadata`);
    assert.match(source, /^Part of \[miuraskills\]\(/m, `skills/${name} does not say in its text that it is part of miuraskills`);
  }
});

test("tech.yaml feeds the technical sheet and is not installed", () => {
  const list = "dependencies:\n  - name: Uno\n    name-en: One\n    licence: MIT\n    optional: true\n";
  const [a, b] = readSkills(folder({
    "a/SKILL.md": skill("a", "license: MIT, except the fonts\n"),
    "a/tech.yaml": list,
    "b/SKILL.md": skill("b"),
  }));
  assert.deepEqual(a.files, ["SKILL.md"]);
  assert.equal(a.tech.licence, "MIT");
  assert.equal(a.tech.dependencies[0].name, "Uno");
  assert.equal(a.en.tech.dependencies[0].name, "One");
  assert.equal(a.tech.dependencies[0].optional, true);
  assert.equal(a.tech.licences, null);
  assert.equal(b.tech.dependencies, null);
  assert.throws(() => readSkills(folder({ "a/SKILL.md": skill("a"), "a/tech.yaml": "dependencies:\n  - name: Uno\n" })), /name and a licence/);
});

test("the prompt lists every file, but not the example or hidden files", () => {
  const [one] = readSkills(
    folder({
      "one/SKILL.md": skill("one", "metadata:\n  example: demo.png\n  example-alt: A demo\n"),
      "one/demo.png": "",
      "one/scripts/a b.py": "",
      "one/.env": "SECRET=1",
    }),
  );
  assert.deepEqual(one.files, ["SKILL.md", "scripts/a b.py"]);
  assert.match(one.prompt, /miuraskills\/skills\/one\/scripts\/a%20b\.py/);
  assert.doesNotMatch(one.prompt, /demo\.png|\.env/);
  assert.equal(one.example.type, "image");
});

test("a video has its version, captions and poster in each language, and none is installed", () => {
  const [a] = readSkills(folder({
    "a/SKILL.md": skill("a", "metadata:\n  example: demo.mp4\n  example-alt: Un vídeo\n"),
    "a/demo.mp4": "", "a/demo.jpg": "", "a/demo.vtt": "WEBVTT\n\n00:00:01.000 --> 00:00:02.000\nHola.\n\n00:00:03.000 --> 00:00:04.000\nAdiós.\n",
    "a/demo-en.mp4": "", "a/demo-en.vtt": "WEBVTT\n\n00:00:01.000 --> 00:00:02.000\nHello.\n",
    "a/demo-notes.md": "",
  }));
  assert.deepEqual(a.files, ["SKILL.md", "demo-notes.md"]);
  assert.equal(a.exampleFiles.length, 5);
  assert.equal(a.example.transcript, "Hola. Adiós.");
  assert.match(a.example.poster, /demo\.jpg$/);
  assert.match(a.en.example.url, /demo-en\.mp4$/);
  assert.equal(a.en.example.transcript, "Hello.");
  assert.equal(a.en.example.poster, "");
  assert.equal(a.ar.example.lang, "es");
});

test("the English page has its own prompt and texts, or falls back to what there is", () => {
  const [a, b] = readSkills(
    folder({
      "a/SKILL.md": skill("a", "metadata:\n  summary: Hace a.\n  summary-en: Makes a.\n"),
      "b/SKILL.md": skill("b", "metadata:\n  summary: Hace b.\n"),
    }),
  );
  assert.equal(a.summary, "Hace a.");
  assert.equal(a.en.summary, "Makes a.");
  assert.equal(b.en.summary, "Does b.");
  assert.match(a.prompt, /^Instálame la skill "a"/);
  assert.equal(a.ar.summary, "Makes a.");
  assert.match(a.ar.prompt, /skills\/a\/SKILL\.md/);
  assert.match(a.en.prompt, /^Install the "a" skill[\s\S]*skills\/a\/SKILL\.md/);
});

test("a skill with many files points at files.json", () => {
  const files = Array.from({ length: 13 }, (_, i) => `f${i}.md`);
  assert.match(buildPrompt("big", files), /big\/files\.json/);
});

test("the featured skill goes first, then the newest", () => {
  const skills = readSkills(
    folder({
      "old/SKILL.md": skill("old", "metadata:\n  date: 2026-01-01\n  featured: true\n"),
      "new/SKILL.md": skill("new", "metadata:\n  date: 2026-02-01\n"),
      "mid/SKILL.md": skill("mid", "metadata:\n  date: 2026-01-15\n"),
      "_draft/SKILL.md": "not ready",
    }),
  );
  assert.deepEqual(skills.map(({ name }) => name), ["old", "new", "mid"]);
});

test("every broken skill is reported at once", () => {
  const root = folder({
    "a/SKILL.md": "no frontmatter",
    "b/SKILL.md": skill("other"),
    "skills/SKILL.md": skill("skills"),
    "c/SKILL.md": skill("c", "metadata:\n  example: gone.png\n"),
  });
  assert.throws(() => readSkills(root), (error) =>
    ["skills/a:", "skills/b:", "skills/skills:", "skills/c:"].every((part) => error.message.includes(part)));
});

test("the search ignores case and accents, and needs every word", () => {
  const list = [
    { name: "a", title: "Résumé", summary: "Writes a CV", tags: ["writing"] },
    { name: "b", title: "Commit", summary: "Writes a message", tags: ["git"] },
  ];
  const names = (...args) => filterSkills(list, ...args).map(({ name }) => name);
  assert.deepEqual(names("RESUME"), ["a"]);
  assert.deepEqual(names("writes message"), ["b"]);
  assert.deepEqual(names("writes", "git"), ["b"]);
  assert.deepEqual(names(""), ["a", "b"]);
});
