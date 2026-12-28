/* Motor de vídeo: escenas en HTML, una línea de tiempo de GSAP y un único reloj.
   Todo lo que se ve es función del tiempo t: seek(t) deja la página exacta para ese instante.
   En el navegador hace de reproductor; con ?render lo dirige scripts/render.mjs. */
(() => {
  'use strict';
  const q = new URLSearchParams(location.search);
  const RENDER = q.has('render');
  const raiz = document.getElementById('video');
  if (!raiz) throw new Error('Falta <main id="video">');
  if (!window.gsap) throw new Error('Falta GSAP: carga /_motor/vendor/gsap.min.js antes de video.js');

  const ANCHO = +raiz.dataset.ancho || 1920, ALTO = +raiz.dataset.alto || 1080, FPS = +raiz.dataset.fps || 30;
  raiz.style.width = ANCHO + 'px'; raiz.style.height = ALTO + 'px';
  document.documentElement.classList.add(RENDER ? 'render' : 'visor');

  // Azar con semilla: cada carga de la página da la misma secuencia, así que todos los trabajadores pintan lo mismo.
  const azar = (semilla = 1) => () => {
    let z = (semilla += 0x6d2b79f5);
    z = Math.imul(z ^ (z >>> 15), z | 1);
    z ^= z + Math.imul(z ^ (z >>> 7), z | 61);
    return ((z ^ (z >>> 14)) >>> 0) / 4294967296;
  };
  Math.random = azar(+raiz.dataset.semilla || 7);

  gsap.config({ force3D: false, nullTargetWarn: true });
  gsap.defaults({ lazy: false, ease: 'power3.out', duration: 0.7, overwrite: false });
  for (const p of ['SplitText', 'DrawSVGPlugin', 'MorphSVGPlugin', 'MotionPathPlugin', 'CustomEase']) if (window[p]) gsap.registerPlugin(window[p]);
  if (window.CustomEase) {
    // Curvas de la casa. «suave» entra y frena largo; «tension» se pasa un poco y vuelve; «cine» es para cámara.
    CustomEase.create('suave', '0.16,1,0.3,1');
    CustomEase.create('tension', '0.34,1.56,0.64,1');
    CustomEase.create('cine', '0.65,0,0.35,1');
    CustomEase.create('salida', '0.7,0,0.84,0');
  }

  const constructores = new Map(), globales = [], porFotograma = [], avisos = [];
  const escenas = [];
  let maestro = null, total = 0, ahora = 0;

  const TRANS = {
    corte: null,
    fundido: (tl, a, b, d) => tl.fromTo(b, { autoAlpha: 0 }, { autoAlpha: 1, duration: d, ease: 'power1.inOut' }, 0),
    empuje: (tl, a, b, d) => {
      tl.fromTo(b, { xPercent: 100 }, { xPercent: 0, duration: d, ease: 'expo.inOut' }, 0);
      if (a) tl.fromTo(a, { xPercent: 0 }, { xPercent: -30, duration: d, ease: 'expo.inOut', immediateRender: false }, 0);
    },
    subida: (tl, a, b, d) => {
      tl.fromTo(b, { yPercent: 100 }, { yPercent: 0, duration: d, ease: 'expo.inOut' }, 0);
      if (a) tl.fromTo(a, { yPercent: 0 }, { yPercent: -30, duration: d, ease: 'expo.inOut', immediateRender: false }, 0);
    },
    cortina: (tl, a, b, d) => tl.fromTo(b, { clipPath: 'inset(0% 0% 0% 100%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: d, ease: 'expo.inOut' }, 0),
    iris: (tl, a, b, d) => tl.fromTo(b, { clipPath: 'circle(0% at 50% 50%)' }, { clipPath: 'circle(75% at 50% 50%)', duration: d, ease: 'power3.inOut' }, 0),
    zoom: (tl, a, b, d) => {
      tl.fromTo(b, { scale: 0.82, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: d, ease: 'expo.out' }, 0);
      if (a) tl.fromTo(a, { scale: 1 }, { scale: 1.25, duration: d, ease: 'expo.in', immediateRender: false }, 0);
    },
  };

  function montar() {
    const nodos = [...raiz.querySelectorAll(':scope > .escena')];
    if (!nodos.length) throw new Error('No hay ninguna <section class="escena">');
    maestro = gsap.timeline({ paused: true });
    let t = 0;
    nodos.forEach((el, i) => {
      const dur = +el.dataset.dur;
      if (!el.id) throw new Error('Escena sin id (la número ' + (i + 1) + ')');
      if (!(dur > 0)) throw new Error('La escena #' + el.id + ' necesita data-dur en segundos');
      let entrada = i ? el.dataset.entrada || 'corte' : 'corte';
      if (!(entrada in TRANS) && entrada !== 'barrido') { avisos.push('#' + el.id + ': entrada desconocida «' + entrada + '», se usa corte'); entrada = 'corte'; }
      const solape = entrada === 'corte' || entrada === 'barrido' ? 0 : Math.min(+el.dataset.trans || 0.7, dur / 2);
      const inicio = Math.max(0, t - solape);
      escenas.push({ id: el.id, el, dur, inicio, fin: inicio + dur, entrada, solape, i });
      el.style.zIndex = i + 1;
      t = inicio + dur;
    });
    total = t;

    escenas.forEach((e, i) => {
      // Estado visible mientras se monta: SplitText, conectar() y enfocar() miden el DOM.
      escenas.forEach((o) => (o.el.style.display = o === e ? '' : 'none'));
      const tl = gsap.timeline();
      const $ = (s) => e.el.querySelector(s), $$ = (s) => [...e.el.querySelectorAll(s)];
      const fn = constructores.get(e.id);
      if (fn) fn({ tl, el: e.el, $, $$, dur: e.dur, escena: e });
      else avisos.push('#' + e.id + ': no tiene Video.escena(); se verá estática');
      if (tl.duration() > e.dur + 0.001) avisos.push('#' + e.id + ': la animación dura ' + tl.duration().toFixed(2) + ' s y la escena ' + e.dur + ' s; se corta el final');
      maestro.add(tl, e.inicio);
      const ant = escenas[i - 1];
      if (e.entrada === 'barrido') {
        const d = +e.el.dataset.trans || 0.9;
        const panel = document.createElement('div');
        panel.className = 'barrido'; panel.style.zIndex = 1000 + i;
        if (e.el.dataset.color) panel.style.background = e.el.dataset.color;
        raiz.appendChild(panel);
        maestro.fromTo(panel, { xPercent: -101 }, { xPercent: 0, duration: d / 2, ease: 'expo.in' }, e.inicio - d / 2)
          .to(panel, { xPercent: 101, duration: d / 2, ease: 'expo.out' }, e.inicio);
      } else if (TRANS[e.entrada]) {
        const tr = gsap.timeline();
        TRANS[e.entrada](tr, ant && ant.el, e.el, e.solape);
        maestro.add(tr, e.inicio);
      }
    });
    globales.forEach((fn) => { const tl = gsap.timeline(); fn({ tl, total, escenas, el: raiz }); maestro.add(tl, 0); });
    maestro.set({}, {}, total);
  }

  function seek(t) {
    t = Math.min(Math.max(+t || 0, 0), total);
    ahora = t;
    for (const e of escenas) {
      const dentro = (t >= e.inicio && t < e.fin) || (e.i === escenas.length - 1 && t >= e.inicio);
      e.el.style.display = dentro ? '' : 'none';
    }
    maestro.seek(t, false);
    // Las animaciones de CSS y de WAAPI siguen el mismo reloj, contado desde el inicio de su escena.
    for (const a of document.getAnimations()) {
      const obj = a.effect && a.effect.target;
      if (!obj || !raiz.contains(obj)) continue;
      const sec = obj.closest('.escena');
      const e = sec && escenas.find((x) => x.el === sec);
      a.pause();
      a.currentTime = Math.max(0, (t - (e ? e.inicio : 0)) * 1000);
    }
    for (const fn of porFotograma) {
      for (const e of escenas) if (e.el.style.display !== 'none') fn(t, t - e.inicio, e);
    }
    if (etiqueta) { const e = escenaEn(t); etiqueta.textContent = '#' + e.id + '  ' + t.toFixed(2) + ' s'; }
    return t;
  }
  const escenaEn = (t) => escenas.findLast((e) => t >= e.inicio) || escenas[0];

  /* ---------- Utilidades de autor ---------- */

  // Resalta código sin dependencias. Basta para JS/TS, JSON, YAML, shell y Markdown en pantalla.
  const CLAVES = /^(?:const|let|var|function|return|if|else|for|while|await|async|import|from|export|default|class|new|try|catch|throw|type|interface|extends|of|in|true|false|null|undefined|def|pass|None|True|False|then|fi|do|done|echo|cd|npm|bun|git|node|npx)$/;
  function resaltar(src, lang = 'js') {
    const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    if (lang === 'texto') return esc(src);
    const almo = lang === 'sh' || lang === 'yaml' || lang === 'py';
    const re = new RegExp(
      [
        almo ? '(#[^\\n]*)' : '(\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/)',
        '("(?:\\\\.|[^"\\\\\\n])*"|\'(?:\\\\.|[^\'\\\\\\n])*\'|`(?:\\\\.|[^`\\\\])*`)',
        '(\\b\\d[\\d_.]*\\b)',
        '([A-Za-z_$][\\w$]*)(?=\\s*\\()',
        '([A-Za-z_$][\\w$-]*)(?=\\s*:)',
        '([A-Za-z_$][\\w$]*)',
        '(--?[a-z][\\w-]*)',
      ].join('|'), 'g');
    let out = '', i = 0, m;
    while ((m = re.exec(src))) {
      out += esc(src.slice(i, m.index)); i = re.lastIndex;
      const [todo, com, str, num, fn, clave, pal, opcion] = m;
      const c = com ? 'c' : str ? 's' : num ? 'n' : fn ? (CLAVES.test(fn) ? 'k' : 'f') : clave ? (lang === 'js' && CLAVES.test(clave) ? 'k' : 'p') : pal ? (CLAVES.test(pal) ? 'k' : '') : opcion && lang === 'sh' ? 'p' : '';
      out += c ? '<span class="tk-' + c + '">' + esc(todo) + '</span>' : esc(todo);
    }
    return out + esc(src.slice(i));
  }
  function codigo(el, src, lang) {
    if (src == null) src = el.textContent;
    src = src.replace(/^\n/, '').replace(/\n\s*$/, '');
    const sangria = Math.min(...src.split('\n').filter((l) => l.trim()).map((l) => l.match(/^ */)[0].length));
    src = src.split('\n').map((l) => l.slice(sangria)).join('\n');
    el.innerHTML = resaltar(src, lang || el.dataset.lang || 'js');
    return el;
  }

  // Parte el texto en un <span class="ch"> por carácter, respetando los spans de color.
  function letras(el) {
    const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), nodos = [];
    while (tw.nextNode()) nodos.push(tw.currentNode);
    const chs = [];
    for (const n of nodos) {
      const f = document.createDocumentFragment();
      for (const c of n.textContent) {
        const s = document.createElement('span'); s.className = 'ch'; s.textContent = c; f.appendChild(s); chs.push(s);
      }
      n.replaceWith(f);
    }
    return chs;
  }
  // Escribe el texto de el como si alguien tecleara. cps = caracteres por segundo.
  function teclear(tl, el, { cps = 28, dur, pos, cursor = true } = {}) {
    const chs = letras(el), n = chs.length, est = { k: 0 };
    el.classList.add('tecleo');
    const pinta = () => {
      const k = Math.round(est.k);
      chs.forEach((c, i) => { c.style.visibility = i < k ? '' : 'hidden'; c.classList.toggle('cursor', cursor && i === k - 1); });
      el.classList.toggle('vacio', cursor && k === 0);
    };
    pinta();
    tl.to(est, { k: n, duration: dur || n / cps, ease: 'none', onUpdate: pinta }, pos);
    return tl;
  }
  // Cuenta de un número a otro. formato recibe el valor y devuelve el texto.
  function contar(tl, el, hasta, { desde = 0, dur = 1.2, pos, ease = 'power2.out', decimales = 0, formato } = {}) {
    const est = { v: desde };
    const f = formato || ((v) => v.toLocaleString('es-ES', { minimumFractionDigits: decimales, maximumFractionDigits: decimales }));
    const pinta = () => (el.textContent = f(est.v));
    pinta();
    tl.to(est, { v: hasta, duration: dur, ease, onUpdate: pinta }, pos);
    return tl;
  }

  // Posición de un elemento dentro de un antepasado, en píxeles del lienzo y sin contar transformaciones.
  function caja(el, hasta) {
    let x = 0, y = 0, n = el;
    while (n && n !== hasta) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
    return { x, y, w: el.offsetWidth, h: el.offsetHeight, cx: x + el.offsetWidth / 2, cy: y + el.offsetHeight / 2 };
  }

  // Cámara 2D sobre un «mundo» más grande que el cuadro: se mueve el mundo, no los objetos.
  function camara(mundo, inicial = {}) {
    const est = { x: ANCHO / 2, y: ALTO / 2, zoom: 1, giro: 0, ...inicial };
    mundo.style.transformOrigin = '0 0';
    mundo.classList.add('mundo');
    const pinta = () => {
      const { x, y, zoom, giro } = est;
      mundo.style.transform = 'translate(' + ANCHO / 2 + 'px,' + ALTO / 2 + 'px) rotate(' + giro + 'deg) scale(' + zoom + ') translate(' + -x + 'px,' + -y + 'px)';
    };
    pinta();
    const api = {
      estado: est,
      // a(tl, {x, y, zoom, giro}, dur, pos, ease)
      a(tl, destino, dur = 1.4, pos, ease = 'cine') { tl.to(est, { ...destino, duration: dur, ease, onUpdate: pinta }, pos); return api; },
      // Encuadra un elemento del mundo dejando «aire» alrededor (1 = justo, 0.6 = con margen).
      enfocar(tl, el, { aire = 0.62, dur = 1.4, pos, ease = 'cine', zoomMax = 2.4 } = {}) {
        const c = caja(el, mundo);
        const zoom = Math.min(zoomMax, (ANCHO * aire) / c.w, (ALTO * aire) / c.h);
        return api.a(tl, { x: c.cx, y: c.cy, zoom }, dur, pos, ease);
      },
      // Plano general: el mundo entero, centrado y a tamaño real.
      general(tl, dur = 1.4, pos, ease = 'cine') { return api.a(tl, { x: ANCHO / 2, y: ALTO / 2, zoom: 1, giro: 0 }, dur, pos, ease); },
    };
    return api;
  }

  // Dibuja un conector SVG entre dos elementos de la misma escena. Devuelve el <path>, listo para drawSVG o motionPath.
  function conectar(a, b, { lado = 'auto', curva = 0.5, clase = '', flecha = true, sep = 14 } = {}) {
    const sec = a.closest('.mundo') || a.closest('.escena');
    let svg = sec.querySelector(':scope > svg.conectores');
    if (!svg) {
      svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('class', 'conectores');
      sec.prepend(svg);
    }
    const A = caja(a, sec), B = caja(b, sec);
    const horiz = lado === 'auto' ? Math.abs(B.cx - A.cx) >= Math.abs(B.cy - A.cy) : lado === 'h';
    let x1, y1, x2, y2, d;
    if (horiz) {
      const s = B.cx > A.cx ? 1 : -1;
      x1 = A.cx + s * (A.w / 2 + sep); y1 = A.cy; x2 = B.cx - s * (B.w / 2 + sep); y2 = B.cy;
      const k = (x2 - x1) * curva;
      d = 'M' + x1 + ' ' + y1 + ' C' + (x1 + k) + ' ' + y1 + ' ' + (x2 - k) + ' ' + y2 + ' ' + x2 + ' ' + y2;
    } else {
      const s = B.cy > A.cy ? 1 : -1;
      x1 = A.cx; y1 = A.cy + s * (A.h / 2 + sep); x2 = B.cx; y2 = B.cy - s * (B.h / 2 + sep);
      const k = (y2 - y1) * curva;
      d = 'M' + x1 + ' ' + y1 + ' C' + x1 + ' ' + (y1 + k) + ' ' + x2 + ' ' + (y2 - k) + ' ' + x2 + ' ' + y2;
    }
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('d', d); p.setAttribute('class', 'conector ' + clase);
    svg.appendChild(p);
    if (flecha) {
      // La punta va aparte para que no se vea antes de que llegue el trazo: usa trazar().
      const g = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      const ang = horiz ? (x2 > x1 ? 0 : 180) : y2 > y1 ? 90 : -90;
      g.setAttribute('d', 'M-16 -12 L0 0 L-16 12'); g.setAttribute('class', 'conector punta ' + clase);
      g.setAttribute('transform', 'translate(' + x2 + ' ' + y2 + ') rotate(' + ang + ')');
      svg.appendChild(g); p.punta = g;
    }
    return p;
  }
  // Dibuja un conector de principio a fin y remata con la punta.
  function trazar(tl, p, { dur = 0.8, pos, ease = 'power2.inOut' } = {}) {
    const sub = gsap.timeline();
    sub.fromTo(p, { drawSVG: '0% 0%' }, { drawSVG: '0% 100%', duration: dur, ease }, 0);
    if (p.punta) sub.fromTo(p.punta, { opacity: 0 }, { opacity: 1, duration: 0.15, ease: 'none' }, dur * 0.82);
    tl.add(sub, pos);
    return tl;
  }

  /* ---------- Revisión automática de un fotograma ---------- */
  function revisar() {
    const fallos = [], R = raiz.getBoundingClientRect(), k = R.width / ANCHO, SEG = 48;
    const opaco = (el) => { let o = 1; for (let n = el; n && n !== raiz; n = n.parentElement) { const s = getComputedStyle(n); if (s.visibility === 'hidden' || s.display === 'none') return 0; o *= +s.opacity; } return o; };
    for (const e of escenas) {
      if (e.el.style.display === 'none') continue;
      for (const el of e.el.querySelectorAll('*')) {
        if (el.closest('svg') && el.tagName !== 'text') continue;
        if (el.closest('[data-sangra]')) continue;
        const propio = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
        if (!propio || el.classList.contains('ch')) continue;
        if (opaco(el) < 0.5) continue;
        // Se mide el texto, no su caja: un párrafo a todo el ancho no está «fuera» si sus letras no lo están.
        const rango = document.createRange(); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
        for (const n of el.childNodes) if (n.nodeType === 3 && n.textContent.trim()) { rango.selectNodeContents(n); for (const c of rango.getClientRects()) { x0 = Math.min(x0, c.left); y0 = Math.min(y0, c.top); x1 = Math.max(x1, c.right); y1 = Math.max(y1, c.bottom); } }
        if (x1 <= x0 || y1 <= y0) continue;
        const x = (x0 - R.left) / k, y = (y0 - R.top) / k, w = (x1 - x0) / k, h = (y1 - y0) / k;
        const enMundo = !!el.closest('.mundo');
        const txt = el.textContent.trim().slice(0, 40);
        const donde = '#' + e.id + ' «' + txt + '»';
        if (enMundo) { /* la cámara encuadra: lo que queda fuera es intencionado */ }
        else if (x < -1 || y < -1 || x + w > ANCHO + 1 || y + h > ALTO + 1) fallos.push({ nivel: 'error', msg: donde + ': texto cortado por el borde del cuadro' });
        else if (x < SEG || y < SEG || x + w > ANCHO - SEG || y + h > ALTO - SEG) fallos.push({ nivel: 'aviso', msg: donde + ': texto fuera de la zona segura (48 px)' });
        const cs = getComputedStyle(el), px = parseFloat(cs.fontSize);
        if (px < 24 && !el.closest('[data-letra-pequena]')) fallos.push({ nivel: 'aviso', msg: donde + ': letra de ' + px.toFixed(0) + ' px; por debajo de 24 no se lee en un reproductor incrustado' });
        if ((cs.overflow === 'hidden' || cs.textOverflow === 'ellipsis') && el.scrollWidth > el.clientWidth + 2) fallos.push({ nivel: 'error', msg: donde + ': el texto no cabe en su caja' });
      }
    }
    for (const e of escenas) {
      if (e.el.style.display === 'none') continue;
      for (const el of e.el.querySelectorAll('.nodo,.tarjeta,.eslabon,.monton,.f,.v,.msj,.papel,.ventana pre')) {
        if (opaco(el) >= 0.5 && el.scrollWidth > el.clientWidth + 4) fallos.push({ nivel: 'error', msg: '#' + e.id + ': el texto se sale de su caja («' + el.textContent.trim().slice(0, 30) + '»)' });
      }
    }
    // Solapes entre piezas: dos cajas visibles que se pisan sin que una contenga a la otra.
    const PIEZAS = '.papel:not(.viaje),.nodo,.tarjeta,.pildora,.bocadillo,.ventana,.f,.eslabon,.monton,.v,.msj,.titular,.pie-nota,.leyendas p';
    const k2 = R.width / ANCHO;
    for (const e of escenas) {
      if (e.el.style.display === 'none') continue;
      const cajas = [...e.el.querySelectorAll(PIEZAS)].filter((el) => opaco(el) >= 0.5).map((el) => {
        let r = el.getBoundingClientRect();
        if (el.matches('.titular,.pie-nota,.leyendas p')) { const g = document.createRange(); g.selectNodeContents(el); r = g.getBoundingClientRect(); }
        return { el, r };
      });
      cajas.forEach((a, i) => cajas.slice(i + 1).forEach((b) => {
        if (a.el.contains(b.el) || b.el.contains(a.el)) return;
        const w = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left), h = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
        if (w > 8 * k2 && h > 8 * k2) fallos.push({ nivel: 'error', msg: '#' + e.id + ': se solapan «' + a.el.textContent.trim().slice(0, 30) + '» y «' + b.el.textContent.trim().slice(0, 30) + '»' });
      }));
    }
    return fallos;
  }

  /* ---------- Reproductor (solo fuera del render) ---------- */
  let etiqueta = null;
  function reproductor() {
    const visor = document.createElement('div'); visor.className = 'visor-marco';
    raiz.parentNode.insertBefore(visor, raiz); visor.appendChild(raiz);
    const barra = document.createElement('div'); barra.className = 'visor-barra';
    barra.innerHTML = '<button data-a="play" title="Espacio" aria-label="Reproducir">▶</button><button data-a="ant" aria-label="Plano anterior">‹</button><button data-a="sig" aria-label="Plano siguiente">›</button><input type="range" min="0" step="0.001" value="0" aria-label="Posición del vídeo"><span class="visor-t"></span><span class="visor-e"></span><button data-a="mudo" aria-label="Silenciar la voz" hidden>🔊</button><button data-a="full" aria-label="Pantalla completa">⛶</button>';
    document.body.appendChild(barra);
    const rango = barra.querySelector('input'), tt = barra.querySelector('.visor-t'), te = barra.querySelector('.visor-e'), bp = barra.querySelector('button');
    rango.max = total;
    const ajusta = () => { const k = Math.min(innerWidth / ANCHO, (innerHeight - 56) / ALTO); raiz.style.transform = 'scale(' + k + ')'; visor.style.width = ANCHO * k + 'px'; visor.style.height = ALTO * k + 'px'; };
    addEventListener('resize', ajusta); ajusta();
    let suena = false, t0 = 0, p0 = 0;
    // Locución: si la hay, el audio marca el reloj y el vídeo para al final en vez de repetirse.
    const audio = window.LOCUCION ? new Audio(window.LOCUCION) : null;
    const ir = (t) => { t = seek(t); rango.value = t; tt.textContent = t.toFixed(2) + ' / ' + total.toFixed(2) + ' s'; te.textContent = '#' + escenaEn(t).id; if (!suena) anota(); };
    // La dirección solo se actualiza en pausa: los navegadores limitan cuántas veces se puede escribir.
    const anota = () => history.replaceState(null, '', '#t=' + ahora.toFixed(2));
    const paso = (ms) => {
      if (!suena) return;
      let t = audio && !audio.paused && !audio.ended ? audio.currentTime : t0 + (ms - p0) / 1000;
      t0 = t; p0 = ms;
      if (t >= total) {
        if (audio) { alterna(); ir(total - 0.6); ahora = total; return; }
        t = 0; t0 = 0;
      }
      ir(t); requestAnimationFrame(paso);
    };
    const alterna = () => { suena = !suena; bp.textContent = suena ? '❚❚' : '▶'; bp.setAttribute('aria-label', suena ? 'Pausar' : 'Reproducir'); if (suena) {
      t0 = ahora >= total - 0.05 ? 0 : ahora; p0 = performance.now(); requestAnimationFrame(paso);
      // Si el navegador no deja sonar sin un clic dentro del vídeo, se queda en pausa con el botón a la vista.
      if (audio) { audio.currentTime = t0; audio.play().catch((e) => { if (e.name === 'NotAllowedError' && suena) alterna(); }); }
    } else { if (audio) audio.pause(); anota(); } };
    const pausa = () => { if (suena) alterna(); };
    bp.onclick = alterna;
    const mudo = barra.querySelector('[data-a="mudo"]');
    const silencia = () => { audio.muted = !audio.muted; mudo.textContent = audio.muted ? '🔇' : '🔊'; mudo.setAttribute('aria-label', audio.muted ? 'Activar la voz' : 'Silenciar la voz'); };
    if (audio) { barra.appendChild(audio); audio.preload = 'auto'; mudo.hidden = false; mudo.onclick = silencia; }
    // Plano a plano: se salta al instante en que ya está todo escrito, para leer sin movimiento.
    const quieto = (e) => Math.max(e.inicio, e.fin - 0.9);
    const salta = (d) => {
      pausa();
      const i = escenaEn(ahora).i, j = d > 0 && ahora < quieto(escenas[i]) - 0.05 ? i : Math.min(escenas.length - 1, Math.max(0, i + d));
      ir(quieto(escenas[j]));
    };
    barra.querySelector('[data-a="ant"]').onclick = () => salta(-1);
    barra.querySelector('[data-a="sig"]').onclick = () => salta(1);
    const full = barra.querySelector('[data-a="full"]');
    full.hidden = !document.fullscreenEnabled;
    full.onclick = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen());
    rango.oninput = () => { pausa(); ir(+rango.value); };
    addEventListener('keydown', (ev) => {
      if (ev.key === ' ') { ev.preventDefault(); alterna(); }
      else if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft') { pausa(); ir(ahora + (ev.key === 'ArrowRight' ? 1 : -1) * (ev.shiftKey ? 1 : 1 / FPS)); }
      else if (ev.key === 'm' && audio) silencia();
      else if (/^[1-9]$/.test(ev.key) && escenas[+ev.key - 1]) { pausa(); ir(escenas[+ev.key - 1].inicio); }
    });
    const h = /t=([\d.]+)/.exec(location.hash);
    ir(h ? +h[1] : Math.min(+raiz.dataset.poster || 0, total));
    if (q.has('auto') && !matchMedia('(prefers-reduced-motion: reduce)').matches) { ir(0); alterna(); }
    avisos.forEach((a) => console.warn('[video] ' + a));
  }

  const listo = (async () => {
    if (document.readyState !== 'complete') await new Promise((r) => addEventListener('load', r, { once: true }));
    // Las fuentes de una escena oculta no se piden solas: se cargan todas antes de medir nada.
    await Promise.all([...document.fonts].map((f) => f.load().catch(() => avisos.push('No carga la fuente ' + f.family))));
    await document.fonts.ready;
    await Promise.all([...document.images].map((im) => im.decode().catch(() => avisos.push('No carga la imagen ' + im.src))));
    if (window.Planos) window.Planos.registrar(window.Video);
    montar();
    if (RENDER) {
      if (q.has('etiqueta')) { etiqueta = document.createElement('div'); etiqueta.className = 'render-etiqueta'; raiz.appendChild(etiqueta); }
      seek(0);
    } else reproductor();
    return { ancho: ANCHO, alto: ALTO, fps: FPS, total, poster: +raiz.dataset.poster || null, avisos, escenas: escenas.map(({ id, inicio, fin, dur, entrada }) => ({ id, inicio, fin, dur, entrada })) };
  })();
  listo.catch((e) => { console.error(e); document.body.insertAdjacentHTML('afterbegin', '<pre class="video-error">' + String(e.message || e).replace(/</g, '&lt;') + '</pre>'); });

  window.Video = {
    ANCHO, ALTO, FPS, RENDER,
    escena: (id, fn) => { if (constructores.has(id)) avisos.push('Video.escena("' + id + '") está dos veces'); constructores.set(id, fn); },
    global: (fn) => globales.push(fn),
    cadaFotograma: (fn) => porFotograma.push(fn),
    azar, codigo, resaltar, letras, teclear, contar, camara, conectar, trazar, caja,
  };
  window.__video = { listo, seek, revisar, get total() { return total; } };
})();
