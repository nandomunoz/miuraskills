/* Trae GSAP de npm la primera vez y lo deja en la caché del usuario: su licencia no deja claro que se pueda redistribuir.
   Sin conexión: descarga gsap-3.15.1.tgz por tu cuenta y pasa su ruta en VIDEO_GSAP. */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';

const VERSION = '3.15.1';
const URL_TGZ = 'https://registry.npmjs.org/gsap/-/gsap-' + VERSION + '.tgz';
const SHA512 = '63yjWRFWj3QRP1UOuD8kcidCcy3nxb1mMRpwHr/xJRvPfm9GtWOXFAYUiL0ro1fgPq2nY53LR+98pAgy9BumBg==';
const ARCHIVOS = ['gsap', 'SplitText', 'DrawSVGPlugin', 'MotionPathPlugin', 'MorphSVGPlugin', 'CustomEase'].map((n) => n + '.min.js');

export async function gsap() {
  const cache = join(process.env.XDG_CACHE_HOME || join(homedir(), '.cache'), 'miuraskills-video');
  const destino = join(cache, 'gsap-' + VERSION);
  if (ARCHIVOS.every((f) => existsSync(join(destino, f)))) return destino;
  let tgz;
  if (process.env.VIDEO_GSAP) tgz = readFileSync(process.env.VIDEO_GSAP);
  else {
    console.error('Descargando GSAP ' + VERSION + ' de npm (solo la primera vez)…');
    const r = await fetch(URL_TGZ, { signal: AbortSignal.timeout(60000) }).catch((e) => { throw new Error('No se pudo descargar GSAP: ' + (e.cause?.message || e.message)); });
    if (!r.ok) throw new Error('No se pudo descargar GSAP: HTTP ' + r.status);
    tgz = Buffer.from(await r.arrayBuffer());
  }
  if (createHash('sha512').update(tgz).digest('base64') !== SHA512) throw new Error('El paquete de GSAP no coincide con el publicado en npm. No se usa.');

  // Un .tar son bloques de 512 bytes: una cabecera con el nombre y el tamaño, y detrás el contenido.
  const tar = gunzipSync(tgz), piezas = new Map();
  for (let i = 0; i + 512 <= tar.length && tar[i];) {
    const nombre = tar.toString('utf8', i, i + 100).replace(/\0.*$/s, ''), largo = parseInt(tar.toString('utf8', i + 124, i + 136), 8) || 0;
    const m = /^package\/dist\/([\w.]+)$/.exec(nombre);
    if (m && ARCHIVOS.includes(m[1])) piezas.set(m[1], tar.subarray(i + 512, i + 512 + largo));
    i += 512 + Math.ceil(largo / 512) * 512;
  }
  const falta = ARCHIVOS.filter((f) => !piezas.has(f));
  if (falta.length) throw new Error('El paquete de GSAP no trae ' + falta.join(', '));
  mkdirSync(cache, { recursive: true });
  const tmp = mkdtempSync(join(cache, 'tmp-'));
  for (const [f, datos] of piezas) writeFileSync(join(tmp, f), datos);
  try { renameSync(tmp, destino); } catch (e) { rmSync(tmp, { recursive: true, force: true }); if (!existsSync(join(destino, ARCHIVOS[0]))) throw e; }
  return destino;
}
