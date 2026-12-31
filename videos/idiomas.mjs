// Traduce los vídeos: de cada index.html en español saca salida/<skill>-en/ y salida/<skill>-ar/,
// listos para el render de la skill /video. Los textos están en videos/<skill>/textos.json,
// como [español, inglés, árabe]; en "ar" van los cambios de posición que pide leer de derecha a izquierda.
//   node videos/idiomas.mjs
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const source = { video: join(root, "../skills/video/ejemplo/index.html") };
const fonts = join(root, "../node_modules/@fontsource-variable/readex-pro/files");
const ARABIC = `
  @font-face { font-family: "Arabe"; src: url("arabe.woff2") format("woff2"); font-weight: 160 700; font-display: block; unicode-range: U+0600-06FF, U+0750-077F, U+FB50-FDFF, U+FE70-FEFC; }
  :root { --f-titular: "Arabe", "Titular", sans-serif; --f-texto: "Arabe", "Texto", sans-serif; }
  #video, #video * { letter-spacing: 0 !important; }
  .antetitulo, .pildora { font-family: "Arabe", "Texto", sans-serif !important; }
  .titular { font-size: 132px; line-height: 1.25; } .titular.m { font-size: 84px; line-height: 1.25; } .titular.s { font-size: 68px; line-height: 1.25; }
  .progreso { transform-origin: 100% 50%; }
`;

for (const { name } of readdirSync(root, { withFileTypes: true }).filter((entry) => existsSync(join(root, entry.name, "textos.json")))) {
  const html = readFileSync(source[name] ?? join(root, name, "index.html"), "utf8");
  const { textos, ar, vertical } = JSON.parse(readFileSync(join(root, name, "textos.json"), "utf8"));
  // La misma página, compuesta para el móvil: su CSS mira la clase .v.
  const guarda = (out, page) => {
    mkdirSync(out, { recursive: true });
    // Sin cambios no se toca, para que montar.mjs no repita el render.
    const file = join(out, "index.html");
    if (!existsSync(file) || readFileSync(file, "utf8") !== page) writeFileSync(file, page);
    if (!vertical || out.endsWith("-v")) return;
    guarda(`${out}-v`, page.replace('data-ancho="1920" data-alto="1080"', 'class="v" data-ancho="1080" data-alto="1920"'));
    if (existsSync(join(out, "arabe.woff2"))) copyFileSync(join(out, "arabe.woff2"), join(`${out}-v`, "arabe.woff2"));
  };
  if (vertical) guarda(join(root, name, "salida", `${name}-es`), html);
  for (const [column, lang] of [[1, "en"], [2, "ar"]]) {
    let page = html;
    const swap = (from, to) => {
      if (!page.includes(from)) throw new Error(`${name}: no está «${from}»`);
      page = page.replaceAll(from, () => to);
    };
    // Primero los más largos: así un texto corto no rompe otro que lo contiene.
    for (const row of [...textos].sort((a, b) => b[0].length - a[0].length)) swap(row[0], row[column]);
    swap('<html lang="es">', `<html lang="${lang}">`);
    const out = join(root, name, "salida", `${name}-${lang}`);
    mkdirSync(out, { recursive: true });
    if (lang === "ar") {
      for (const [from, to] of ar) swap(from, to);
      swap("</style>", `${ARABIC}</style>`);
      swap('<main id="video"', '<main id="video" dir="rtl"');
      // Las letras árabes van unidas: el título entra palabra a palabra.
      swap("type: 'words,chars'", "type: 'words'");
      swap("t.chars", "t.words");
      swap("stagger: 0.024", "stagger: 0.12");
      copyFileSync(join(fonts, "readex-pro-arabic-wght-normal.woff2"), join(out, "arabe.woff2"));
    }
    guarda(out, page);
  }
}
