import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { buildPrompt, parseFrontmatter, pickFeatured, readSkills } from "../lib/skills.js";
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
  assert.match(a.en.prompt, /^Install the "a" skill[\s\S]*skills\/a\/SKILL\.md/);
});

test("a skill with many files points at files.json", () => {
  const files = Array.from({ length: 13 }, (_, i) => `f${i}.md`);
  assert.match(buildPrompt("big", files), /big\/files\.json/);
});

test("the featured skill goes first and on the home page, then the newest", () => {
  const skills = readSkills(
    folder({
      "old/SKILL.md": skill("old", "metadata:\n  date: 2026-01-01\n  featured: true\n"),
      "new/SKILL.md": skill("new", "metadata:\n  date: 2026-02-01\n"),
      "mid/SKILL.md": skill("mid", "metadata:\n  date: 2026-01-15\n"),
      "_draft/SKILL.md": "not ready",
    }),
  );
  assert.deepEqual(skills.map(({ name }) => name), ["old", "new", "mid"]);
  assert.equal(pickFeatured(skills).name, "old");
  assert.equal(pickFeatured(skills.slice(1)).name, "new");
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
