#!/usr/bin/env node
/* De guion.json a index.html, comprobando antes que el guion cabe y no inventa nada.
   node guion.mjs <carpeta del vídeo> [--sin-fuentes] [--poster]
   En la carpeta va también fuente.md, con aquello en lo que se basa el vídeo. */
import { existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const AQUI = dirname(fileURLToPath(import.meta.url));
const Planos = createRequire(import.meta.url)('../motor/planos.js');
const args = process.argv.slice(2);
const carpeta = args.find((a) => !a.startsWith('--'));
const fallo = (lista) => { console.error(lista.map((m) => '✗ ' + m).join('\n')); process.exit(1); };
if (!carpeta) fallo(['Uso: node guion.mjs <carpeta> [--sin-fuentes] [--poster]']);
const dir = resolve(carpeta), ruta = join(dir, 'guion.json');
if (!existsSync(ruta)) fallo(['No existe ' + ruta]);
let g;
try { g = JSON.parse(readFileSync(ruta, 'utf8')); } catch (e) { fallo(['guion.json no es JSON válido: ' + e.message]); }

const err = Planos.forma(g);
if (err.length) fallo(err);

if (g.planos[0].voz && (!g.locucion || JSON.stringify(g.locucion.textos) !== JSON.stringify(g.planos.map((p) => p.voz)) || !existsSync(join(dir, 'voz.m4a')))) console.warn('! La voz no está generada o ha cambiado: ejecuta voz.mjs');
const tiempos = Planos.duraciones(g);
const n = g.planos.length;
if (n < 4 || n > 9) err.push('El guion tiene ' + n + ' planos; deben ser de 4 a 9.');
if (g.planos[0].tipo !== 'titulo') err.push('El primer plano debe ser «titulo».');
if (g.planos[n - 1].tipo !== 'cierre') err.push('El último plano debe ser «cierre».');
const { total } = tiempos, [min, max] = Planos.limites(g);
if (total < min - 0.5 || total > max) err.push('Dura ' + total.toFixed(1) + ' s; debe durar entre ' + min + ' y ' + max + '. ' + (total > max ? 'Acorta textos o quita elementos.' : 'Añade un plano, elementos o algo de texto.'));
if (g.logo && !existsSync(join(dir, g.logo))) err.push('No existe la imagen de «logo»: ' + g.logo);

if (!args.includes('--sin-fuentes')) {
  // Lo que se afirma sale de fuente.md, y la salida de una terminal, de un .txt copiado de una ejecución.
  if (!existsSync(join(dir, 'fuente.md'))) fallo([...err, 'Falta fuente.md: guarda ahí el texto, la idea o los datos con su origen de los que sale el vídeo.']);
  const fuente = readdirSync(dir).filter((f) => f === 'fuente.md' || f.endsWith('.txt')).map((f) => readFileSync(join(dir, f), 'utf8')).join('\n');
  const limpia = (s) => s.replace(/[`*]/g, '').replace(/\s+/g, ' ');
  const todo = limpia(fuente), esta = (s) => todo.includes(limpia(s).trim());

  const textos = [], literales = [];
  const recorre = (v, clave) => {
    if (typeof v === 'string') { if (!['tipo', 'lenguaje', 'sentido'].includes(clave)) textos.push(v); }
    else if (Array.isArray(v)) v.forEach((x) => recorre(x, clave));
    else if (v && typeof v === 'object') Object.entries(v).forEach(([k, x]) => recorre(x, k));
  };
  g.planos.forEach((p) => { recorre(p); if (p.tipo === 'codigo' || p.tipo === 'terminal') literales.push(...p.lineas); });
  for (const l of literales) if (l.trim() && !esta(l.trim())) err.push('Esta línea de código o terminal no está tal cual en la fuente: «' + l + '»');
  // Cifras, identificadores y citas: si no están en la fuente, se han inventado o se han copiado mal.
  for (const t of textos) if (!literales.includes(t)) {
    const piezas = t.match(/«[^»]+»|[A-Za-z]+_\w+|\b[A-Z]{1,4}-?\d+\b|--[a-z][\w-]+|\d+(?:[.,]\d+)?/g) || [];
    for (const x of piezas) if (!esta(x.replace(/[«»]/g, ''))) err.push('«' + x.replace(/[«»]/g, '') + '» no aparece en la fuente (en: «' + t + '»)');
  }
}
if (err.length) fallo([...new Set(err)]);

const salida = join(dir, 'index.html'), MARCA = '<!-- generado por guion.mjs: no editar -->';
if (existsSync(salida) && !readFileSync(salida, 'utf8').includes(MARCA)) fallo(['index.html está escrito a mano y no se sobrescribe. Muévelo o bórralo.']);
const html = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const idioma = /^[a-z]{2}(-[A-Z]{2})?$/.test(g.idioma || '') ? g.idioma : 'es';
const incrustado = JSON.stringify(g).split('<').join(String.fromCharCode(92) + 'u003c');
writeFileSync(salida, ['<!doctype html>', MARCA, '<html lang="' + idioma + '">', '<head>', '<meta charset="utf-8">', '<title>' + html(g.etiqueta) + '</title>',
  '<link rel="stylesheet" href="/_motor/video.css">', '<link rel="stylesheet" href="/_motor/planos.css">', '</head>', '<body>',
  '<main id="video" data-ancho="1920" data-alto="1080" data-fps="30"></main>',
  '<script type="application/json" id="guion">' + incrustado + '</script>', '<script src="/_motor/arranca.js"></script>', '</body>', '</html>', ''].join('\n'));
console.log('✓ ' + salida + ' · ' + tiempos.total.toFixed(1) + ' s');

if (args.includes('--poster')) {
  const t = tiempos.poster;
  const base = join(dir, 'poster');
  const r = spawnSync(process.execPath, [join(AQUI, 'render.mjs'), dir, '--fotograma', String(t), '--salida', base], { encoding: 'utf8', timeout: 120000 });
  const png = base + '-' + t.toFixed(2).replace('.', '_') + '.png';
  if (r.status !== 0 || !existsSync(png)) fallo(['No se pudo hacer el póster: ' + r.stderr]);
  if (spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', png, '-vf', 'scale=1280:-1', '-q:v', '4', '-update', '1', base + '.jpg']).status !== 0) fallo(['ffmpeg no pudo crear el póster']);
  rmSync(png);
  console.log('✓ ' + base + '.jpg');
}
