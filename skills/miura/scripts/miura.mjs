#!/usr/bin/env node
/* Busca, instala y actualiza skills de miuraskills, y solo de miuraskills. Sin dependencias: Node 18+.

   node miura.mjs                         pregunta qué quieres hacer, propone skills e instala las que elijas
   node miura.mjs lista                   el catálogo de hoy en JSON, con lo que ya tienes instalado, también de otros sitios
   node miura.mjs instala <skill> [...]   instala, y actualiza las que tengas de otra versión
     --proyecto          en .claude/skills/ de esta carpeta, en vez de en la tuya (~/.claude/skills/)
     --carpeta <ruta>    la carpeta de skills de otro agente
     --reemplaza         permite cambiar una skill que has tocado tú o que no se instaló desde aquí

   El catálogo se lee de la web cada vez: las skills nuevas aparecen solas. Cada archivo se compara con su huella
   antes de guardarlo, y una skill no se cambia hasta que están todos sus archivos. No ejecuta nada de lo que instala. */
import { createHash } from "node:crypto";
import { existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { createInterface } from "node:readline/promises";

const ORIGEN = process.env.MIURA_ORIGEN || "https://nandomunoz.com/miuraskills/";
// Lo que se instaló y con qué huellas: así se sabe si has cambiado algo tú.
const NOTA = ".miura.json";
const huella = (datos) => createHash("sha256").update(datos).digest("hex");

async function baja(url) {
  let r;
  try {
    r = await fetch(url, { signal: AbortSignal.timeout(60000) });
  } catch (fallo) {
    throw new Error(`No se puede conectar con ${new URL(url).host}: ${fallo.cause?.code ?? fallo.message}`);
  }
  if (!r.ok) throw new Error(`${url} responde ${r.status}`);
  return Buffer.from(await r.arrayBuffer());
}

export function valida(catalogo) {
  for (const { name, files } of catalogo.skills) {
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name)) throw new Error(`Nombre de skill no válido: ${name}`);
    for (const { path, sha256 } of files) {
      // Ninguna ruta puede salirse de la carpeta de su skill.
      if (path.split("/").some((parte) => !parte || parte.startsWith(".") || /[\\:*?"<>|\0]/.test(parte))) throw new Error(`Ruta no válida en ${name}: ${path}`);
      if (!/^[0-9a-f]{64}$/.test(sha256)) throw new Error(`Falta la huella de ${name}/${path}`);
    }
  }
  return catalogo;
}
const catalogo = async () => valida(JSON.parse((await baja(new URL("skills/index.json", ORIGEN))).toString("utf8")));

const archivos = (dir, antes = "") => readdirSync(join(dir, antes), { withFileTypes: true })
  .flatMap((e) => (e.isDirectory() ? archivos(dir, `${antes}${e.name}/`) : [`${antes}${e.name}`]))
  .filter((ruta) => ruta !== NOTA && !/(^|\/)(__pycache__|node_modules|\.DS_Store)(\/|$)/.test(ruta));

/** no | al día | hay versión nueva | cambiada por ti | de otro origen */
export function estado(skill, carpeta) {
  const dir = join(carpeta, skill.name);
  if (!existsSync(dir)) return "no";
  if (lstatSync(dir).isSymbolicLink() || !lstatSync(dir).isDirectory()) return "de otro origen";
  const tiene = Object.fromEntries(archivos(dir).map((ruta) => [ruta, huella(readFileSync(join(dir, ruta)))]));
  const igual = (lista) => Object.keys(tiene).length === Object.keys(lista).length && Object.entries(lista).every(([ruta, h]) => tiene[ruta] === h);
  if (igual(Object.fromEntries(skill.files.map((f) => [f.path, f.sha256])))) return "al día";
  if (!existsSync(join(dir, NOTA))) return "de otro origen";
  return igual(JSON.parse(readFileSync(join(dir, NOTA), "utf8")).files) ? "hay versión nueva" : "cambiada por ti";
}

/** Las carpetas de skills donde mirar: la elegida y las dos de Claude Code. */
const carpetas = (elegida) => [...new Set([elegida, join(homedir(), ".claude", "skills"), join(process.cwd(), ".claude", "skills")])];
const tambien = (skill, elegida) => carpetas(elegida).filter((c) => c !== elegida && estado(skill, c) !== "no").map((c) => join(c, skill.name));

/** Las skills instaladas que no son del catálogo: quizá una ya hace lo que se pide. */
export function otras(skills, donde) {
  const del = new Set(skills.map((s) => s.name));
  return donde.filter(existsSync).flatMap((carpeta) => readdirSync(carpeta)
    .filter((name) => !del.has(name) && existsSync(join(carpeta, name, "SKILL.md")))
    .map((name) => ({ name, carpeta, description: (/^description:\s*(?:[|>][-+]?\s*\n\s*)?(.+)$/m.exec(readFileSync(join(carpeta, name, "SKILL.md"), "utf8"))?.[1] ?? "").slice(0, 300) })));
}

async function instala(skill, carpeta, reemplaza) {
  const antes = estado(skill, carpeta), dir = join(carpeta, skill.name);
  if (antes === "al día") return "ya estaba al día";
  if (["cambiada por ti", "de otro origen"].includes(antes) && !reemplaza) return `NO instalada: ya hay una ${antes}. Con --reemplaza se cambia y se guarda la que tienes`;
  mkdirSync(carpeta, { recursive: true });
  const nueva = mkdtempSync(join(carpeta, ".miura-"));
  try {
    for (const { path, sha256 } of skill.files) {
      const datos = await baja(new URL(["skills", skill.name, ...path.split("/")].map(encodeURIComponent).join("/"), ORIGEN));
      if (huella(datos) !== sha256) throw new Error(`${path} no coincide con lo publicado. Prueba otra vez en unos minutos`);
      mkdirSync(dirname(join(nueva, path)), { recursive: true });
      writeFileSync(join(nueva, path), datos);
    }
    writeFileSync(join(nueva, NOTA), JSON.stringify({ origen: ORIGEN, files: Object.fromEntries(skill.files.map((f) => [f.path, f.sha256])) }, null, 2));
    let copia = "";
    if (antes !== "no") {
      // Fuera de la carpeta de skills, para que el agente no cargue las dos.
      copia = join(dirname(carpeta), "skills-anteriores", `${skill.name}-${Date.now()}`);
      mkdirSync(dirname(copia), { recursive: true });
      renameSync(dir, copia);
    }
    try {
      renameSync(nueva, dir);
    } catch (fallo) {
      if (copia) renameSync(copia, dir);
      throw fallo;
    }
    return antes === "no" ? `instalada en ${dir}` : `actualizada. La anterior está en ${copia}`;
  } finally {
    rmSync(nueva, { recursive: true, force: true });
  }
}

const VACIAS = new Set("de la el un en mi tu su es al lo le me te se si no ya to my me it is in of an we do para como quiero hacer que con una uno los las del por mis tus sus esta este esto algo want make with that this from have need the and for".split(" "));
const raices = (texto) => new Set(texto.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").split(/[^\p{L}\p{N}]+/u).filter((p) => p.length > 1 && !VACIAS.has(p)).map((p) => p.slice(0, 5)));
/** Las skills que comparten palabras con lo que se pide, la que más primero. Un agente lo hace mejor: lee el catálogo y razona. */
export function propone(skills, pedido) {
  const pide = [...raices(pedido)];
  const puntos = ({ name, tags, summary, use, summaryEn }) => {
    const fuerte = raices(`${name} ${tags.join(" ")}`), todo = raices(`${summary} ${use} ${summaryEn}`);
    return pide.reduce((n, p) => n + (fuerte.has(p) ? 3 : todo.has(p) ? 1 : 0), 0);
  };
  return skills.filter((s) => s.name !== "miura").map((skill) => [puntos(skill), skill]).filter(([n]) => n).sort((a, b) => b[0] - a[0]).map(([, skill]) => skill);
}

async function pregunta(carpeta, reemplaza) {
  if (!process.stdin.isTTY) throw new Error("Aquí no se puede preguntar. Usa «lista» e «instala»");
  const { skills } = await catalogo(), rl = createInterface({ input: process.stdin, output: process.stdout });
  try {
    console.log(`\n  🐂 miuraskills · ${skills.length} skills. Solo busco en este catálogo.\n`);
    const pedido = await rl.question("¿Qué quieres hacer? ");
    const buenas = propone(skills, pedido), encajan = buenas.length ? buenas : skills.filter((s) => s.name !== "miura");
    const tienes = encajan.filter((s) => estado(s, carpeta) === "al día"), muestra = encajan.filter((s) => !tienes.includes(s));
    if (tienes.length) console.log(`\nYa tienes al día, y no se tocan: ${tienes.map((s) => `/${s.name}`).join(", ")}`);
    if (!muestra.length) return console.log("No te falta ninguna.");
    console.log(buenas.length ? "\nTe convienen:\n" : "\nNinguna de miuraskills encaja claramente. Estas son todas:\n");
    muestra.forEach((s, i) => {
      const tiene = estado(s, carpeta), donde = tambien(s, carpeta);
      console.log(`  ${i + 1}) /${s.name}${tiene === "no" ? "" : ` (${tiene})`}\n     ${s.summary}${donde.length ? `\n     Ya está en ${donde.join(" y en ")}` : ""}`);
    });
    const elige = (await rl.question("\n¿Cuáles instalo? Números separados por espacios, «todas» o Intro para ninguna: ")).trim().toLowerCase();
    const elegidas = elige === "todas" ? muestra : [...new Set(elige.split(/[\s,]+/).filter(Boolean))].map((n) => muestra[Number(n) - 1]);
    if (elegidas.includes(undefined)) throw new Error("Ese número no está en la lista. No he instalado nada");
    if (!elegidas.length) return console.log("No he instalado nada.");
    console.log("");
    for (const s of elegidas) console.log(`/${s.name}: ${await instala(s, carpeta, reemplaza)}`);
    console.log("\nReinicia tu agente si no aparecen.");
  } finally {
    rl.close();
  }
}

async function main(args) {
  const reemplaza = args.includes("--reemplaza"), n = args.indexOf("--carpeta");
  if (n >= 0 && (!args[n + 1] || args[n + 1].startsWith("--"))) throw new Error("--carpeta necesita una ruta");
  const carpeta = n >= 0 ? resolve(args[n + 1]) : join(args.includes("--proyecto") ? process.cwd() : homedir(), ".claude", "skills");
  const [que, ...nombres] = args.filter((a, i) => !a.startsWith("--") && !(n >= 0 && i === n + 1));
  if (!que) return pregunta(carpeta, reemplaza);
  if (que === "lista") {
    const { skills } = await catalogo();
    return console.log(JSON.stringify({ carpeta, skills: skills.map(({ files, ...s }) => ({ ...s, files: files.map((f) => f.path), instalada: estado({ ...s, files }, carpeta), tambienEn: tambien({ ...s, files }, carpeta) })), otras: otras(skills, carpetas(carpeta)) }, null, 2));
  }
  if (que !== "instala" || !nombres.length) throw new Error("Usa: miura.mjs [lista | instala <skill> ...]");
  const { skills } = await catalogo();
  const pedidas = [...new Set(nombres.map((x) => x.replace(/^\//, "")))].map((x) => skills.find((s) => s.name === x) ?? x);
  const faltan = pedidas.filter((s) => typeof s === "string");
  if (faltan.length) throw new Error(`No existe: ${faltan.join(", ")}. Hay ${skills.map((s) => s.name).join(", ")}`);
  for (const s of pedidas) {
    const que_ha_pasado = await instala(s, carpeta, reemplaza);
    console.log(`/${s.name}: ${que_ha_pasado}`);
    if (que_ha_pasado.startsWith("NO")) process.exitCode = 1;
  }
}

if (process.argv[1] && /miura\.mjs$/.test(process.argv[1])) {
  main(process.argv.slice(2)).catch((fallo) => {
    console.error(fallo.message);
    process.exitCode = 1;
  });
}
