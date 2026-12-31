import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { catalogue } from "../lib/catalogue.js";
import { readSkills } from "../lib/skills.js";
import { propone, valida } from "../skills/miura/scripts/miura.mjs";

const huella = "0".repeat(64);
const con = (name, path) => ({ skills: [{ name, files: [{ path, sha256: huella }] }] });

test("the catalogue has every skill of the repository, with its files", () => {
  const root = resolve("skills"), skills = readSkills(root), { skills: all } = valida(JSON.parse(catalogue(root, skills)));
  assert.deepEqual(all.map(({ name, files }) => [name, files.map((f) => f.path)]), skills.map(({ name, files }) => [name, files]));
});

test("no file can leave the folder of its skill", () => {
  for (const [name, path] of [["a", "../b"], ["a", "b/../../c"], ["a", "/etc/x"], ["a", "C:/x"], ["a", "b\\..\\c"], ["a", ".env"], ["../a", "b"], ["", "b"]]) {
    assert.throws(() => valida(con(name, path)), /no válid/, `${name} ${path}`);
  }
  valida(con("my-skill", "scripts/a b.py"));
});

test("it suggests by what is asked, and never itself", () => {
  const { skills } = JSON.parse(catalogue(resolve("skills"), readSkills(resolve("skills"))));
  assert.equal(propone(skills, "quiero hacer un vídeo de mi web")[0].name, "video");
  assert.equal(propone(skills, "fusionar mis ramas de GitHub")[0].name, "pr");
  assert.ok(!propone(skills, "instalar skills del catálogo").some((s) => s.name === "miura"));
  assert.deepEqual(propone(skills, "xyzzy"), []);
});

test("it installs, says what you have, updates, and does not overwrite your changes", async () => {
  const web = mkdtempSync(join(tmpdir(), "miura-web-")), tuyas = join(mkdtempSync(join(tmpdir(), "miura-")), "skills");
  const pon = (text) => writeFileSync(join(web, "one", "SKILL.md"), `---\nname: one\ndescription: Does one.\n---\n${text}\n`);
  mkdirSync(join(web, "one"));
  let roto = false;
  const server = createServer((req, res) => {
    const path = decodeURIComponent(req.url).replace("/skills/", "");
    res.end(path === "index.json" ? catalogue(web, readSkills(web)) : roto ? "otra cosa" : readFileSync(join(web, path)));
  });
  await new Promise((listo) => server.listen(0, "127.0.0.1", listo));
  const miura = (...args) => new Promise((listo) => {
    const p = spawn(process.execPath, [resolve("skills/miura/scripts/miura.mjs"), ...args, "--carpeta", tuyas], { env: { ...process.env, MIURA_ORIGEN: `http://127.0.0.1:${server.address().port}/` } });
    let out = "";
    for (const s of [p.stdout, p.stderr]) s.on("data", (d) => (out += d));
    p.on("close", (code) => listo({ code, out }));
  });
  const lista = async () => JSON.parse((await miura("lista")).out);
  const mia = join(tuyas, "one", "SKILL.md");
  try {
    pon("v1");
    assert.equal((await lista()).skills[0].instalada, "no");
    roto = true;
    assert.equal((await miura("instala", "one")).code, 1);
    assert.deepEqual(readdirSync(tuyas), []);
    roto = false;
    assert.match((await miura("instala", "/one")).out, /instalada en/);
    assert.equal((await lista()).skills[0].instalada, "al día");
    assert.match((await miura("instala", "one")).out, /ya estaba al día/);

    pon("v2");
    assert.equal((await lista()).skills[0].instalada, "hay versión nueva");
    assert.match((await miura("instala", "one")).out, /actualizada/);
    assert.match(readFileSync(mia, "utf8"), /v2/);

    writeFileSync(mia, "lo mío");
    assert.equal((await lista()).skills[0].instalada, "cambiada por ti");
    const no = await miura("instala", "one");
    assert.equal(no.code, 1);
    assert.match(no.out, /NO instalada/);
    assert.equal(readFileSync(mia, "utf8"), "lo mío");
    await miura("instala", "one", "--reemplaza");
    const copias = join(tuyas, "..", "skills-anteriores");
    assert.ok(readdirSync(copias).some((c) => readFileSync(join(copias, c, "SKILL.md"), "utf8") === "lo mío"));

    rmSync(join(tuyas, "one"), { recursive: true });
    for (const name of ["one", "ajena"]) {
      mkdirSync(join(tuyas, name));
      writeFileSync(join(tuyas, name, "SKILL.md"), `---\nname: ${name}\ndescription: Otra cosa.\n---\n`);
    }
    const hay = await lista();
    assert.equal(hay.skills[0].instalada, "de otro origen");
    assert.equal(hay.otras.find((o) => o.name === "ajena").description, "Otra cosa.");
    assert.equal((await miura("instala", "nada")).code, 1);
    assert.ok(!existsSync(join(tuyas, "nada")));
  } finally {
    server.close();
  }
});
