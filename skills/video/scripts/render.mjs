#!/usr/bin/env node
/* Render de un vídeo hecho con el motor. Sin dependencias: Node 22+, Chrome o Chromium y FFmpeg.
   Abre la página en Chrome sin ventana, coloca el reloj en cada fotograma con __video.seek(t),
   hace una captura y monta el vídeo con FFmpeg. No graba la pantalla: el resultado es idéntico en cada pasada.

   node render.mjs <carpeta> [opciones]
     --ver                 solo sirve la carpeta y da la dirección para verla en el navegador
     --revisar             comprueba textos cortados, fuera de zona segura o pequeños, y los avisos del motor
     --hoja                hoja de contactos (PNG) con 3 fotogramas por escena, para mirarla antes de renderizar
     --fotograma 12.5      un PNG a tamaño completo del segundo indicado (admite varios: 1,4.5,9)
     --escena id           limita --hoja o el render a una escena
     --desde s --hasta s   limita el render a un tramo
     --borrador            rápido: escala 1, 15 fps, sin desenfoque, solo MP4
     --escala 2            supermuestreo: captura al doble y reduce (bordes y texto más finos). Por defecto 2
     --desenfoque 4        desenfoque de movimiento: subfotogramas por fotograma (0 = sin él). Por defecto 0
     --obturador 0.5       fracción del fotograma que queda expuesta (0.5 = 180°)
     --formatos mp4,webm   mp4 = H.264 (vale en todas partes); webm = AV1 (pesa menos). Por defecto los dos
     --audio pista.mp3     mezcla una pista de audio (locución o música)
     --salida ruta/nombre  sin extensión. Por defecto <carpeta>/salida/<nombre de la carpeta>
     --trabajadores 4      pestañas en paralelo
     --sin-gpu             no usa la gráfica (si las capturas salen negras o Chrome falla) */
import { spawn, spawnSync } from 'node:child_process';
import { createServer } from 'node:http';
import { createReadStream, existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { availableParallelism, homedir, tmpdir } from 'node:os';
import { basename, dirname, extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gsap } from './gsap.mjs';

const MOTOR = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'motor');
const arg = process.argv.slice(2);
const op = {}; const pos = [];
for (let i = 0; i < arg.length; i++) {
  if (arg[i].startsWith('--')) { const k = arg[i].slice(2); op[k] = arg[i + 1] && !arg[i + 1].startsWith('--') ? arg[++i] : true; } else pos.push(arg[i]);
}
const fallo = (m) => { console.error('✗ ' + m); process.exit(1); };
if (!pos[0] || op.ayuda || op.help) { console.log('Uso: node render.mjs <carpeta> [--ver | --revisar | --hoja | --fotograma t | --borrador] …  Las opciones están al principio de este archivo.'); process.exit(pos[0] ? 0 : 1); }
let carpeta = resolve(pos[0]);
if (existsSync(carpeta) && statSync(carpeta).isFile()) carpeta = dirname(carpeta);
if (!existsSync(join(carpeta, 'index.html'))) fallo('No existe ' + join(carpeta, 'index.html'));

/* ---------- Servidor: la carpeta del vídeo en /, el motor en /_motor y GSAP en /_motor/vendor ---------- */
const VENDOR = await gsap().catch((e) => fallo(e.message));
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.gif': 'image/gif', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.json': 'application/json', '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4', '.wav': 'audio/wav', '.mp4': 'video/mp4', '.webm': 'video/webm' };
const servidor = createServer((req, res) => {
  // Solo se atiende por su dirección local: así una web ajena no llega aquí cambiando la DNS de su dominio.
  const puerto = servidor.address().port;
  if (![`127.0.0.1:${puerto}`, `localhost:${puerto}`].includes(req.headers.host)) { res.writeHead(403).end(); return; }
  let ruta;
  try { ruta = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch { res.writeHead(400).end(); return; }
  if (ruta === '/favicon.ico') { res.writeHead(204).end(); return; }
  if (ruta.endsWith('/')) ruta += 'index.html';
  const base = ruta.startsWith('/_motor/vendor/') ? VENDOR : ruta.startsWith('/_motor/') ? MOTOR : carpeta;
  const f = normalize(join(base, ruta.replace(/^\/_motor\/(vendor\/)?/, '/')));
  if (f !== base && !f.startsWith(base + sep)) { res.writeHead(403).end(); return; }
  if (!existsSync(f) || !statSync(f).isFile()) { res.writeHead(404).end('No existe ' + ruta); return; }
  res.writeHead(200, { 'content-type': MIME[extname(f).toLowerCase()] || 'application/octet-stream', 'cache-control': 'no-store' });
  createReadStream(f).pipe(res);
});
await new Promise((r) => servidor.listen(+op.puerto || 0, '127.0.0.1', r));
const ORIGEN = 'http://127.0.0.1:' + servidor.address().port;

if (op.ver) {
  console.log('Vídeo en ' + ORIGEN + '/   (espacio: reproducir · ←/→: fotograma · mayús+←/→: segundo · 1-9: escena)\nCtrl+C para parar.');
  await new Promise(() => {});
}

/* ---------- Chrome por CDP, con el WebSocket de Node ---------- */
function buscaChrome() {
  const cand = [process.env.CHROME, 'google-chrome-stable', 'google-chrome', 'chromium', 'chromium-browser', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Chromium.app/Contents/MacOS/Chromium', 'C:/Program Files/Google/Chrome/Application/chrome.exe'];
  const pw = join(homedir(), '.cache', 'ms-playwright');
  if (existsSync(pw)) for (const d of readdirSync(pw).filter((x) => x.startsWith('chromium')).sort().reverse()) cand.push(join(pw, d, 'chrome-linux', 'chrome'), join(pw, d, 'chrome-linux', 'headless_shell'));
  for (const c of cand.filter(Boolean)) {
    if (c.includes('/') || c.includes('\\')) { if (existsSync(c)) return c; continue; }
    const w = spawnSync(process.platform === 'win32' ? 'where' : 'which', [c], { encoding: 'utf8' });
    if (w.status === 0) return w.stdout.trim().split('\n')[0];
  }
  fallo('No encuentro Chrome ni Chromium. Instálalo o indica la ruta en la variable CHROME.');
}
if (spawnSync('ffmpeg', ['-version']).status !== 0) fallo('No encuentro ffmpeg en el PATH.');

const perfil = mkdtempSync(join(tmpdir(), 'video-chrome-'));
const chrome = spawn(buscaChrome(), ['--headless=new', ...(process.platform === 'linux' && existsSync('/dev/dri/renderD128') && !op['sin-gpu'] ? ['--enable-gpu', '--use-angle=gl', '--ignore-gpu-blocklist'] : []), '--remote-debugging-pipe', '--user-data-dir=' + perfil, '--no-first-run', '--no-default-browser-check', '--hide-scrollbars', '--mute-audio',
  '--force-color-profile=srgb', '--font-render-hinting=none', '--disable-lcd-text', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows',
  '--disable-features=Translate,PaintHolding', '--run-all-compositor-stages-before-draw', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe', 'pipe', 'pipe'] });
let tmp = null;
const limpia = () => { try { chrome.kill('SIGKILL'); } catch {} try { servidor.close(); } catch {} for (const d of [perfil, tmp]) if (d) try { rmSync(d, { recursive: true, force: true, maxRetries: 3 }); } catch {} };
process.on('exit', limpia); process.on('SIGINT', () => process.exit(130));
// CDP por las tuberías 3 y 4 del proceso: a diferencia de un puerto, solo este script puede hablar con Chrome.
const [, , errores, ordenes, respuestas] = chrome.stdio;
let sec = 0, registro = ''; const pend = new Map(); const oyentes = [];
errores.on('data', (d) => { registro = (registro + d).slice(-4000); });
ordenes.on('error', () => {});
const cerradoAntes = (c) => { for (const { mal } of pend.values()) mal(new Error('Chrome se cerró (' + c + '):\n' + registro)); pend.clear(); };
chrome.on('exit', cerradoAntes);
const recibe = (texto) => {
  const m = JSON.parse(texto);
  if (m.id && pend.has(m.id)) { const { ok, mal, metodo } = pend.get(m.id); pend.delete(m.id); m.error ? mal(new Error(metodo + ': ' + m.error.message)) : ok(m.result); }
  else if (m.method) for (const f of oyentes) f(m);
};
// Cada mensaje acaba en un byte cero; una captura llega en muchos trozos.
let trozos = [];
respuestas.setEncoding('utf8');
respuestas.on('data', (d) => {
  const partes = d.split('\0');
  for (let i = 0; i < partes.length - 1; i++) { trozos.push(partes[i]); recibe(trozos.join('')); trozos = []; }
  trozos.push(partes.at(-1));
});
const cdp = (metodo, params = {}, sessionId) => new Promise((ok, mal) => { const id = ++sec; pend.set(id, { ok, mal, metodo }); ordenes.write(JSON.stringify({ id, method: metodo, params, sessionId }) + '\0'); });
const arranque = setTimeout(() => fallo('Chrome no arranca:\n' + registro), 20000);
await cdp('Browser.getVersion').catch((e) => fallo(e.message));
clearTimeout(arranque);

const consola = [];
oyentes.push((m) => {
  if (m.method === 'Runtime.exceptionThrown') consola.push('Error en la página: ' + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text));
  if (m.method === 'Runtime.consoleAPICalled' && (m.params.type === 'error' || m.params.type === 'warning')) consola.push(m.params.type + ': ' + m.params.args.map((a) => a.value ?? a.description ?? '').join(' '));
  if (m.method === 'Network.loadingFailed' && !m.params.canceled) consola.push('No carga un recurso (' + m.params.errorText + ')');
  if (m.method === 'Network.responseReceived' && m.params.response.status >= 400) consola.push('HTTP ' + m.params.response.status + ' en ' + m.params.response.url.replace(ORIGEN, ''));
});

async function pestana(ancho, alto, escala, extra = '') {
  const { targetId } = await cdp('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await cdp('Target.attachToTarget', { targetId, flatten: true });
  const s = (m, p) => cdp(m, p, sessionId);
  await Promise.all([s('Page.enable'), s('Runtime.enable'), s('Network.enable')]);
  await s('Emulation.setDeviceMetricsOverride', { width: ancho, height: alto, deviceScaleFactor: escala, mobile: false });
  await s('Emulation.setFocusEmulationEnabled', { enabled: true });
  await s('Page.navigate', { url: ORIGEN + '/index.html?render=1' + extra });
  const ev = async (expr) => {
    const r = await s('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result.value;
  };
  for (let i = 0; ; i++) {
    if (await ev('!!(window.__video && document.readyState === "complete")').catch(() => false)) break;
    if (i > 200) throw new Error('La página no define __video: ¿carga /_motor/video.js?\n' + consola.join('\n'));
    await new Promise((r) => setTimeout(r, 50));
  }
  const meta = await ev('__video.listo');
  const captura = async (t, jpeg) => {
    await ev('__video.seek(' + t + ')');
    // Chrome a veces no contesta a una captura cuando las otras pestañas ya han acabado: se trae al frente y se repite.
    for (let intento = 1; ; intento++) {
      let reloj;
      const r = await Promise.race([
        s('Page.captureScreenshot', { ...(jpeg ? { format: 'jpeg', quality: 98 } : { format: 'png' }), optimizeForSpeed: true, captureBeyondViewport: false }),
        new Promise((ok) => { reloj = setTimeout(ok, 4000, null); }),
      ]);
      clearTimeout(reloj);
      if (r) return Buffer.from(r.data, 'base64');
      if (intento === 5) throw new Error('Chrome no responde al capturar el segundo ' + t.toFixed(2));
      console.error('! captura sin respuesta en ' + t.toFixed(2) + ' s; reintento ' + intento);
      await s('Page.bringToFront');
      await ev('__video.seek(' + t + ')');
    }
  };
  return { ev, captura, meta, cerrar: () => cdp('Target.closeTarget', { targetId }) };
}
const ffmpeg = (args) => new Promise((ok, mal) => {
  const p = spawn('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args], { stdio: ['ignore', 'inherit', 'pipe'] });
  let err = ''; p.stderr.on('data', (d) => (err += d));
  p.on('exit', (c) => (c === 0 ? ok() : mal(new Error('ffmpeg falló:\n' + err))));
});
const mb = (f) => (statSync(f).size / 1048576).toFixed(2) + ' MB';

/* ---------- Trabajo ---------- */
const html = (await import('node:fs')).readFileSync(join(carpeta, 'index.html'), 'utf8');
const dato = (n, d) => +(new RegExp('data-' + n + '="(\\d+)"').exec(html)?.[1] ?? d);
const ANCHO = dato('ancho', 1920), ALTO = dato('alto', 1080);
const borrador = !!op.borrador;
const escala = +(op.escala ?? (borrador ? 1 : 2));
const nombre = basename(carpeta);
// La locución del vídeo entra sola, salvo en tramos sueltos, donde quedaría desplazada.
if (!op.audio && !op.escena && op.desde === undefined && op.hasta === undefined && existsSync(join(carpeta, 'voz.m4a'))) op.audio = join(carpeta, 'voz.m4a');
const salida = resolve(op.salida || join(carpeta, 'salida', nombre));
mkdirSync(dirname(salida), { recursive: true });
tmp = mkdtempSync(join(tmpdir(), 'video-fotogramas-'));

try {
  const etiq = op.hoja ? '&etiqueta=1' : '';
  const p0 = await pestana(ANCHO, ALTO, op.hoja ? 0.5 : op.fotograma ? 1 : escala, etiq);
  const meta = p0.meta;
  const fps = +(op.fps ?? (borrador ? Math.min(15, meta.fps) : meta.fps));
  const esc = op.escena ? meta.escenas.find((e) => e.id === op.escena) || fallo('No hay escena #' + op.escena + '. Hay: ' + meta.escenas.map((e) => e.id).join(', ')) : null;
  const avisos = () => [...new Set([...meta.avisos, ...consola])];

  if (op.revisar) {
    let errores = 0; const vistos = new Set();
    for (const e of esc ? [esc] : meta.escenas) for (const f of [0.5, 0.92]) {
      await p0.ev('__video.seek(' + (e.inicio + e.dur * f) + ')');
      for (const x of await p0.ev('__video.revisar()')) { if (vistos.has(x.msg)) continue; vistos.add(x.msg); if (x.nivel === 'error') errores++; console.log((x.nivel === 'error' ? '✗ ' : '! ') + x.msg + '  (' + (e.inicio + e.dur * f).toFixed(1) + ' s)'); }
    }
    for (const a of avisos()) { console.log('! ' + a); if (/^Error|^HTTP|No carga/.test(a)) errores++; }
    console.log('\n' + meta.escenas.length + ' escenas, ' + meta.total.toFixed(1) + ' s' + (vistos.size || avisos().length ? '' : '. Sin problemas.'));
    meta.escenas.forEach((e) => console.log('  ' + e.inicio.toFixed(1).padStart(6) + ' s  #' + e.id + '  (' + e.dur + ' s, ' + e.entrada + ')'));
    process.exitCode = errores ? 2 : 0;
  } else if (op.fotograma) {
    for (const t of String(op.fotograma).split(',').map(Number)) {
      const f = salida + '-' + t.toFixed(2).replace('.', '_') + '.png';
      writeFileSync(f, await p0.captura(t)); console.log(f);
    }
  } else if (op.hoja) {
    const tiempos = [];
    for (const e of esc ? [esc] : meta.escenas) for (const f of esc ? [0.04, 0.15, 0.3, 0.45, 0.6, 0.75, 0.88, 0.98] : [0.12, 0.55, 0.95]) tiempos.push(e.inicio + e.dur * f);
    let i = 0; for (const t of tiempos) writeFileSync(join(tmp, 'h' + String(i++).padStart(4, '0') + '.png'), await p0.captura(t));
    const cols = esc ? 4 : 3, filas = Math.ceil(tiempos.length / cols), porHoja = cols * 4, hojas = [];
    for (let h = 0; h * porHoja < tiempos.length; h++) {
      const f = salida + '-hoja' + (tiempos.length > porHoja ? '-' + (h + 1) : '') + '.png';
      await ffmpeg(['-start_number', h * porHoja, '-i', join(tmp, 'h%04d.png'), '-frames:v', '1', '-vf', 'scale=' + Math.round(1920 / cols) + ':-1:flags=lanczos,tile=' + cols + 'x' + Math.min(4, filas - h * 4) + ':padding=6:color=0x222222', '-update', '1', f]);
      hojas.push(f);
    }
    console.log(hojas.join('\n'));
    for (const a of avisos()) console.log('! ' + a);
  } else {
    const sub = borrador ? 0 : Math.max(0, +(op.desenfoque ?? 0)), k = sub > 1 ? sub : 1, obt = +(op.obturador ?? 0.5);
    const desde = +(op.desde ?? (esc ? esc.inicio : 0)), hasta = Math.min(meta.total, +(op.hasta ?? (esc ? esc.fin : meta.total)));
    const n = Math.max(1, Math.round((hasta - desde) * fps));
    const formatos = String(op.formatos || (borrador ? 'mp4' : 'mp4,webm')).split(',');
    const jpeg = escala > 1; // al reducir a la mitad, un JPEG de calidad 98 no se distingue del PNG y es mucho más rápido
    const nTrab = Math.max(1, Math.min(+(op.trabajadores ?? Math.min(6, Math.max(2, availableParallelism() >> 1))), n));
    console.log(meta.total.toFixed(1) + ' s · ' + n + ' fotogramas a ' + fps + ' fps · ' + ANCHO + '×' + ALTO + ' (captura ×' + escala + (k > 1 ? ', desenfoque ×' + k : '') + ') · ' + nTrab + ' pestañas');
    const tabs = [p0, ...(await Promise.all(Array.from({ length: nTrab - 1 }, () => pestana(ANCHO, ALTO, escala))))];
    // BT.709 en rango de vídeo y etiquetado: sin esto los colores se lavan o cambian según el reproductor.
    const prev = k > 1 ? 'tmix=frames=' + k + ",select='eq(mod(n\\," + k + ')\\,' + (k - 1) + ")',setpts=N/(" + fps + '*TB),' : '';
    const matriz = jpeg ? ':in_color_matrix=bt601' : '';
    const escalado = 'scale=' + ANCHO + ':' + ALTO + ':flags=lanczos+accurate_rnd+full_chroma_int:in_range=pc:out_range=tv:out_color_matrix=bt709' + matriz;
    const color = ['-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-color_range', 'tv'];
    const son = (c, b) => (op.audio ? ['-map', '1:a', '-c:a', c, '-b:a', b, '-shortest'] : ['-an']);
    const pix = { mp4: 'yuv420p', webm: 'yuv420p10le' };
    for (const f of formatos) if (!pix[f]) throw new Error('Formato desconocido: ' + f + ' (mp4 o webm)');
    const args = ['-f', 'image2pipe', '-c:v', jpeg ? 'mjpeg' : 'png', '-framerate', String(fps * k), '-i', 'pipe:0', ...(op.audio ? ['-i', resolve(op.audio)] : []),
      '-filter_complex', '[0:v]' + prev + 'split=' + formatos.length + formatos.map((f) => '[a' + f + ']').join('') + ';' + formatos.map((f) => '[a' + f + ']' + escalado + ',format=' + pix[f] + '[' + f + ']').join(';')];
    for (const f of formatos) {
      args.push('-map', '[' + f + ']', '-r', String(fps));
      if (f === 'mp4') args.push('-c:v', 'libx264', '-preset', borrador ? 'veryfast' : 'slow', '-crf', String(op.crf ?? (borrador ? 23 : 17)), '-tune', 'animation', '-profile:v', 'high', ...(ANCHO * ALTO <= 2088960 && fps <= 30 ? ['-level', '4.1', '-refs', '4'] : []), '-g', String(fps * 4), ...color, ...son('aac', '160k'), '-movflags', '+faststart', salida + '.mp4');
      else args.push('-c:v', 'libsvtav1', '-preset', '6', '-crf', String(op['crf-av1'] ?? 30), '-g', String(fps * 8), '-svtav1-params', 'tune=0', ...color, ...son('libopus', '96k'), salida + '.webm');
    }
    const ff = spawn('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args], { stdio: ['pipe', 'inherit', 'pipe'] });
    let ferr = '', roto = null; ff.stderr.on('data', (d) => (ferr += d)); ff.stdin.on('error', () => {});
    const finFf = new Promise((ok) => ff.on('close', (c) => { if (c) roto = new Error('ffmpeg falló:\n' + ferr); ok(); }));

    // Los fotogramas llegan desordenados de las pestañas y salen en orden hacia FFmpeg, sin pasar por disco.
    // Nadie se adelanta más de MARGEN fotogramas, para que la memoria no crezca.
    let sig = 0, escritos = 0, hechos = 0, poster = null; const t0 = Date.now(), totalCap = n * k, listos = new Map(), MARGEN = nTrab * 4;
    const conPoster = !borrador && !op.escena && op.desde == null && op.hasta == null;
    const tp = Math.min(meta.poster ?? 2, meta.total - 0.1), iPoster = Math.min(n - 1, Math.round(tp * fps)) * k;
    let vaciando = Promise.resolve();
    const vacia = () => (vaciando = vaciando.then(async () => {
      while (listos.has(escritos) && !roto) {
        const b = listos.get(escritos); listos.delete(escritos); escritos++;
        if (!ff.stdin.write(b)) await Promise.race([new Promise((r) => ff.stdin.once('drain', r)), finFf]);
      }
    }));
    await Promise.all(tabs.map(async (tab) => {
      for (;;) {
        const i = sig++; if (i >= totalCap) break;
        while (i - escritos > MARGEN && !roto) await new Promise((r) => setTimeout(r, 5));
        if (roto) throw roto;
        const j = Math.floor(i / k), s = i % k;
        const img = await tab.captura(desde + (j + (k > 1 ? (s / k) * obt : 0)) / fps, jpeg);
        if (conPoster && i === iPoster) poster = img;
        listos.set(i, img); vacia();
        if (++hechos % 30 === 0 || hechos === totalCap) process.stdout.write('\r  capturando ' + hechos + '/' + totalCap + '  (' + (hechos / ((Date.now() - t0) / 1000)).toFixed(1) + ' por segundo)   ');
      }
    }));
    await vacia(); ff.stdin.end(); await finFf; if (roto) throw roto;
    process.stdout.write('\n');
    for (const f of formatos) console.log('  ' + salida + '.' + f + '  ' + mb(salida + '.' + f));
    if (poster) {
      const orig = join(tmp, 'poster'); writeFileSync(orig, poster);
      await ffmpeg(['-i', orig, '-vf', 'scale=' + ANCHO + ':' + ALTO + ':flags=lanczos', '-q:v', '3', '-update', '1', salida + '.jpg']);
      console.log('  ' + salida + '.jpg  (póster, segundo ' + tp + ')');
    }
    for (const a of avisos()) console.log('! ' + a);
    console.log('Hecho en ' + ((Date.now() - t0) / 1000).toFixed(0) + ' s.');
  }
} catch (e) {
  console.error('✗ ' + (e.stack || e.message)); for (const a of consola) console.error('! ' + a); process.exitCode = 1;
}
// Cierre ordenado: si Chrome sigue escribiendo, su perfil temporal no se puede borrar.
const cerrado = new Promise((r) => (chrome.exitCode !== null ? r() : chrome.once('exit', r)));
cdp('Browser.close').catch(() => {});
await Promise.race([cerrado, new Promise((r) => setTimeout(r, 4000))]);
process.exit();
