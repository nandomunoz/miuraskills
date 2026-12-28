#!/usr/bin/env node
/* Crea la carpeta de un vídeo nuevo a partir de la plantilla.
   node nuevo.mjs <carpeta> ["Título"] */
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const [destino, titulo] = process.argv.slice(2);
if (!destino) { console.error('Uso: node nuevo.mjs <carpeta> ["Título"]'); process.exit(1); }
const dir = resolve(destino), f = join(dir, 'index.html');
if (existsSync(f)) { console.error('✗ Ya existe ' + f + '. No se sobrescribe.'); process.exit(1); }
mkdirSync(dir, { recursive: true });
const plantilla = join(dirname(fileURLToPath(import.meta.url)), '..', 'plantilla', 'index.html');
if (titulo) writeFileSync(f, readFileSync(plantilla, 'utf8').replace('TÍTULO DEL VÍDEO', titulo.replace(/[<&]/g, '')));
else copyFileSync(plantilla, f);
console.log(f);
