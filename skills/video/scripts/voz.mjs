#!/usr/bin/env node
/* Genera la locución de un vídeo en local con Piper: un campo «voz» por plano -> voz.m4a.
   node voz.mjs <carpeta del vídeo> [--voz davefx|sharvard:0|sharvard:1|en_US-lessac-medium] [--muestra "frase"]
   Anota en guion.json cuánto dura cada frase, para que cada plano le deje sitio. */
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { homedir, tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const AQUI = dirname(fileURLToPath(import.meta.url));
const Planos = createRequire(import.meta.url)('../motor/planos.js');
const TTS = process.env.VIDEO_TTS || join(homedir(), '.local/share/miuraskills-video');
const fallo = (m) => { console.error('✗ ' + m); process.exit(1); };

const args = process.argv.slice(2), op = {};
let carpeta;
for (let i = 0; i < args.length; i++) args[i].startsWith('--') ? (op[args[i].slice(2)] = args[++i]) : (carpeta = args[i]);
if (!carpeta) fallo('Uso: node voz.mjs <carpeta> [--voz davefx] [--muestra "frase"]');
const dir = resolve(carpeta), ruta = join(dir, 'guion.json');
const g = JSON.parse(readFileSync(ruta, 'utf8'));
const err = Planos.forma(g);
if (err.length) fallo(err.join('\n✗ '));

const elegida = String(op.voz || (g.locucion && g.locucion.voz) || 'davefx');
const [nombre, hablante] = elegida.split(':');
const python = join(TTS, 'venv/bin/python'), archivo = nombre.includes('_') ? nombre : 'es_ES-' + nombre + '-medium', modelo = join(TTS, 'voces', archivo + '.onnx');
if (!existsSync(python) || !existsSync(modelo)) fallo('Falta Piper o la voz «' + nombre + '». Cómo instalarlos: guion.md, apartado «Voice».');

// La lista de pronunciación escribe las palabras inglesas como se leen en español: solo vale para voces españolas.
const pron = !archivo.startsWith('es_') ? [] : Object.entries(JSON.parse(readFileSync(join(AQUI, 'pronunciacion.json'), 'utf8'))).sort((a, b) => b[0].length - a[0].length);
const hablado = (t) => pron.reduce((s, [de, a]) => s.replace(new RegExp('(?<![\\p{L}_])' + de + '(?![\\p{L}_])', 'giu'), a), t);

const tmp = mkdtempSync(join(tmpdir(), 'voz-'));
const sintetiza = (textos) => {
  const r = spawnSync(python, [join(AQUI, 'voz.py')], { input: JSON.stringify({ modelo, hablante: hablante === undefined ? null : +hablante, salida: tmp, textos: textos.map(hablado) }), encoding: 'utf8' });
  if (r.status !== 0) fallo('Piper ha fallado: ' + r.stderr);
  return JSON.parse(r.stdout.trim().split('\n').pop());
};
const ffmpeg = (a) => { const r = spawnSync('ffmpeg', ['-v', 'error', '-y', ...a], { encoding: 'utf8' }); if (r.status !== 0) fallo('ffmpeg: ' + r.stderr); };
const SALIDA = ['-ac', '1', '-ar', '44100', '-c:a', 'aac', '-b:a', '64k', '-movflags', '+faststart'];

if (op.muestra) {
  sintetiza([op.muestra]);
  const m = join(dir, 'muestra-' + nombre + (hablante === undefined ? '' : '-' + hablante) + '.m4a');
  ffmpeg(['-i', join(tmp, '0.wav'), '-af', 'loudnorm=I=-16:TP=-1.5', ...SALIDA, m]);
  console.log('✓ ' + m);
} else {
  if (!g.planos[0].voz) fallo('El guion no tiene «voz» en sus planos.');
  const textos = g.planos.map((p) => p.voz);
  g.locucion = { voz: elegida, duraciones: sintetiza(textos), textos };
  const t = Planos.duraciones(g);
  const entradas = textos.flatMap((_, i) => ['-i', join(tmp, i + '.wav')]);
  const mezcla = textos.map((_, i) => '[' + i + ']adelay=' + Math.round(t.voces[i] * 1000) + ':all=1[a' + i + ']').join(';') +
    ';' + textos.map((_, i) => '[a' + i + ']').join('') + 'amix=inputs=' + textos.length + ':normalize=0,loudnorm=I=-16:TP=-1.5,apad=whole_dur=' + t.total.toFixed(2);
  ffmpeg([...entradas, '-filter_complex', mezcla, '-t', t.total.toFixed(2), ...SALIDA, join(dir, 'voz.m4a')]);
  writeFileSync(ruta, JSON.stringify(g, null, 1) + '\n');
  console.log('✓ voz.m4a · ' + g.locucion.voz + ' · vídeo de ' + t.total.toFixed(1) + ' s');
  t.planos.forEach((d, i) => console.log('  ' + g.planos[i].tipo.padEnd(9) + ' plano ' + d.toFixed(1) + ' s · voz ' + g.locucion.duraciones[i].toFixed(1) + ' s'));
}
rmSync(tmp, { recursive: true, force: true });
