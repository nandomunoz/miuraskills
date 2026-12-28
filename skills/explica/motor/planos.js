/* Catálogo de planos: cada tipo recibe datos de guion.json y monta HTML, tiempos y animación.
   Los tiempos salen de las palabras que hay que leer. Sirve en el navegador y en Node (guion.mjs). */
(() => {
'use strict';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const palabras = (s) => String(s || '').trim().split(/\s+/).filter(Boolean).length;
const leer = (...t) => 0.5 + t.reduce((n, s) => n + palabras(s), 0) / 3;
const marca = (texto, parte) => {
  const i = parte ? texto.indexOf(parte) : -1;
  return i < 0 ? esc(texto) : esc(texto.slice(0, i)) + '<span class="resalte">' + esc(parte) + '</span>' + esc(texto.slice(i + parte.length));
};
const luces = (x, y) => '<div class="fondo luces" style="--lx:' + x + '%;--ly:' + y + '%"></div>';
const fin = '<div class="fondo vineta"></div><div class="fondo grano"></div>';
const cabecera = (p) => (p.antetitulo ? '<p class="antetitulo">' + esc(p.antetitulo) + '</p>' : '') + '<h2 class="titular s">' + esc(p.titular) + '</h2>';
const entraResalte = (tl, el, t) => { if (el) tl.from(el, { '--r': 0, duration: 0.7, ease: 'expo.inOut' }, t); };
const pieNota = (p) => (p.nota ? '<p class="pie-nota">' + esc(p.nota) + '</p>' : '');
const entraPieNota = ({ tl, $ }, p, t) => { if (p.nota) tl.from($('.pie-nota'), { y: 40, opacity: 0, duration: 0.7 }, t); };
const entraCabecera = ({ tl, $ }) => {
  if ($('.antetitulo')) tl.from($('.antetitulo'), { x: -40, opacity: 0 }, 0.4);
  tl.from($('.titular'), { y: 50, opacity: 0, duration: 0.8, ease: 'suave' }, 0.5);
};

/* Campos: [máx. caracteres, máx. palabras]. «?» al final del nombre = opcional. */
const T = {};

T.titulo = {
  campos: { titular: [30, 6], 'resalta?': [30, 6], frase: [90, 14] },
  dur: (p) => Math.max(4.8, 1.3 + leer(p.titular, p.frase) * 0.75),
  html: (p, g) => luces(20, 15) + '<div class="fondo rejilla"></div><div class="centro"><p class="antetitulo">' + esc(g.etiqueta) + '</p><h1 class="titular">' + marca(p.titular, p.resalta) + '</h1><p class="entradilla">' + esc(p.frase) + '</p></div>' + fin,
  anima: ({ tl, $, dur }) => {
    const t = SplitText.create($('.titular'), { type: 'words,chars' });
    tl.from($('.antetitulo'), { y: 24, opacity: 0, duration: 1, ease: 'suave' }, 0.2)
      .from(t.chars, { yPercent: 70, opacity: 0, filter: 'blur(14px)', stagger: 0.028, duration: 0.9, ease: 'suave' }, 0.4);
    entraResalte(tl, $('.resalte'), 1.2);
    tl.from($('.entradilla'), { y: 30, opacity: 0, duration: 0.8, ease: 'suave' }, 1.3).to($('.centro'), { scale: 1.035, duration: dur, ease: 'none' }, 0);
  },
};

T.dialogo = {
  campos: { persona: [48, 8], agente: [48, 8], giro: [64, 10], 'resalta?': [40, 6] },
  dur: (p) => 3.2 + leer(p.agente) + leer(p.giro) + 1,
  html: (p) => luces(75, 10) + '<div class="fondo puntos"></div><div class="actor izq"><div class="bocadillo">' + esc(p.persona) + '</div><div data-kit="persona" data-pelo="melena" data-ropa="var(--bien-base)" data-color-pelo="#2b1d3a"></div></div><div class="actor der"><div class="bocadillo ia der">' + esc(p.agente) + '</div><div data-kit="agente"></div></div><p class="giro titular s">' + marca(p.giro, p.resalta) + '</p>' + fin,
  anima: ({ tl, $, $$, dur }, p) => {
    const a = $('.izq'), b = $('.der'), [b1, b2] = $$('.bocadillo'), giro = 3 + leer(p.agente);
    tl.from(a, { y: 420, duration: 0.9, ease: 'tension' }, 0.3).from(b, { y: 420, duration: 0.9, ease: 'tension' }, 0.45);
    Kit.respirar(tl, a, dur - 1.4, 1.3); Kit.respirar(tl, b, dur - 1.6, 1.5, 6);
    tl.from(b1, { scale: 0, opacity: 0, duration: 0.5, ease: 'tension' }, 1.2);
    Kit.hablar(tl, a, 0.9, 1.25); Kit.gesto(tl, b, 'pensando', 2.1);
    tl.from(b2, { scale: 0, opacity: 0, duration: 0.5, ease: 'tension' }, 2.6);
    Kit.gesto(tl, b, 'contento', 2.6); Kit.hablar(tl, b, 1.2, 2.65); Kit.gesto(tl, a, 'duda', giro - 0.3);
    tl.from($('.giro'), { y: -50, opacity: 0, duration: 0.8, ease: 'suave' }, giro);
    entraResalte(tl, $('.giro .resalte'), giro + 0.7);
    Kit.gesto(tl, b, 'alerta', giro + 0.3);
  },
};

T.papel = {
  campos: { titular: [40, 7], bocadillo: [36, 7], cabeza: [24, 3], lineas: { min: 1, max: 4, item: [30, 5] }, estado: [32, 6] },
  dur: (p) => 3.6 + p.lineas.length * 0.5 + leer(p.titular) + leer(p.estado) * 0.8 + 0.8,
  html: (p) => luces(75, 10) + '<div class="fondo puntos"></div><h2 class="cabeza titular m">' + esc(p.titular) + '</h2><div class="cuerpo"><div class="actor"><div class="bocadillo ia">' + esc(p.bocadillo) + '</div><div data-kit="agente"></div></div><div class="col"><div class="papel"><p class="cab">' + esc(p.cabeza) + '</p>' + p.lineas.map((l) => '<p class="l">' + esc(l) + '</p>').join('') + '</div><span class="pildora mal l"><i data-icono="reloj" class="s"></i>' + esc(p.estado) + '</span></div></div>' + fin,
  anima: ({ tl, $, $$, dur }, p) => {
    const ia = $('.actor'), t2 = 3.4 + p.lineas.length * 0.5, t3 = t2 + leer(p.titular);
    tl.from(ia, { y: 420, duration: 0.9, ease: 'tension' }, 0.3);
    Kit.respirar(tl, ia, dur - 1.4, 1.3);
    tl.from($('.bocadillo'), { scale: 0, opacity: 0, duration: 0.5, ease: 'tension' }, 1.1);
    Kit.hablar(tl, ia, 1, 1.15); Kit.gesto(tl, ia, 'pensando', 2.2);
    tl.from($('.papel'), { x: -420, scale: 0.3, rotation: -10, opacity: 0, duration: 0.8, ease: 'suave' }, 2.4)
      .from($$('.papel .l'), { x: -24, opacity: 0, stagger: 0.5, duration: 0.45 }, 3.1)
      .from($('.cabeza'), { y: 50, opacity: 0, duration: 0.8, ease: 'suave' }, t2)
      .from($('.col .pildora'), { scale: 0.6, y: 30, opacity: 0, duration: 0.5, ease: 'tension' }, t3);
    Kit.gesto(tl, ia, 'dormido', t3 + 0.6);
  },
};

/* Viaje: cada mensaje lleva su leyenda; una leyenda de más va al final y marca el historial. */
const pasosViaje = (p) => {
  let t = 3.4;
  const out = p.leyendas.map((l, i) => { const ini = i ? t : 0.9; const paso = Math.max(i ? 2.4 : 3, leer(l) + 0.9); t = ini + paso + (i ? 0 : 0.5); return { ini, paso }; });
  return { out, fin: t };
};
T.viaje = {
  campos: { de: { nombre: [14, 2], sub: [18, 2] }, a: { nombre: [14, 2], sub: [18, 2] }, mensajes: { min: 1, max: 3, item: { titulo: [20, 3], texto: [30, 4], sentido: ['ida', 'vuelta'] } }, leyendas: { min: 1, max: 4, item: [50, 9] }, 'historial?': { min: 2, max: 3, item: [20, 3] } },
  dur: (p) => pasosViaje(p).fin + 1.2,
  html: (p) => {
    const nodo = (n, id, x, icono) => '<div class="nodo ' + id + '" style="left:' + x + 'px"><i data-icono="' + icono + '"></i>' + esc(n.nombre) + '<small>' + esc(n.sub) + '</small></div>';
    return luces(50, 40) + '<div class="fondo rejilla"></div><div class="mundo">' + nodo(p.de, 'de', 250, 'chispa') + nodo(p.a, 'a', 1270, 'engranaje') +
      (p.historial ? '<div class="historial">' + p.historial.map((h) => '<div class="msj">' + esc(h) + '</div>').join('') + '</div>' : '') +
      p.mensajes.map((m) => '<div class="viaje papel"><b>' + esc(m.titulo) + '</b>' + esc(m.texto) + '</div>').join('') +
      '</div><div class="leyendas">' + p.leyendas.map((l) => '<p>' + esc(l) + '</p>').join('') + '</div>' + fin;
  },
  anima: ({ tl, $, $$ }, p) => {
    const mundo = $('.mundo'), cam = Video.camara(mundo, { x: 450, y: 340, zoom: 1.7 });
    const de = $('.nodo.de'), a = $('.nodo.a'), ley = $$('.leyendas p'), msj = $$('.msj'), viajes = $$('.viaje'), { out } = pasosViaje(p);
    const C = Video.caja(de, mundo), D = Video.caja(a, mundo), medio = (C.cx + D.cx) / 2;
    tl.from(de, { scale: 0, rotation: -8, duration: 0.8, ease: 'tension' }, 0.5);
    cam.general(tl, 1.5, 2.0);
    tl.from(a, { scale: 0, rotation: 8, duration: 0.7, ease: 'tension' }, 2.6);
    out.forEach(({ ini, paso }, i) => {
      if (i) tl.to(ley[i - 1], { y: -40, opacity: 0, duration: 0.3, ease: 'power2.in' }, ini);
      tl.from(ley[i], { y: 40, opacity: 0, duration: 0.6 }, ini + (i ? 0.3 : 0));
      const m = p.mensajes[i], el = viajes[i];
      if (m) {
        const hasta = ini + paso + (i ? 0 : 0.5), sale = i ? ini + 0.2 : 3.4, ida = m.sentido === 'ida', x0 = ida ? C.cx + 190 : D.cx - 190, x1 = ida ? D.cx - 190 : C.cx + 190;
        gsap.set(el, { xPercent: -50, yPercent: -50, y: C.cy });
        tl.fromTo(el, { x: x0, opacity: 0, scale: 0.4 }, { x: medio, opacity: 1, scale: 1, duration: 0.7, ease: 'suave' }, sale)
          .to(el, { x: x1, opacity: 0, scale: 0.4, duration: 0.45, ease: 'power2.in' }, hasta - 0.6)
          .to(ida ? a : de, { scale: 1.07, duration: 0.25, yoyo: true, repeat: 1 }, hasta - 0.25);
      }
      if (msj[i]) tl.from(msj[i], { y: -60, opacity: 0, scale: 0.8, duration: 0.55, ease: 'tension' }, ini + paso * 0.55);
      if (i === out.length - 1 && msj.length) tl.to(msj, { scale: 1.07, duration: 0.25, stagger: 0.12, yoyo: true, repeat: 1 }, ini + 1.2);
    });
  },
};

T.codigo = {
  campos: { 'antetitulo?': [30, 5], titular: [40, 7], archivo: [30, 3], lenguaje: ['js', 'sh', 'yaml', 'py', 'texto'], lineas: { min: 1, max: 8, item: [72, 99] }, focos: { min: 1, max: 4, numero: true }, 'notas?': { min: 1, max: 2, item: { titulo: [30, 5], texto: [28, 5] } } },
  dur: (p) => 2.4 + p.focos.length * 1.8 + (p.notas || []).reduce((n, x) => n + leer(x.titulo, x.texto) * 0.6, 0) + 1.2,
  html: (p) => luces(12, 80) + cabecera(p) + '<div class="ventana"><header>' + esc(p.archivo) + '</header><pre><span class="foco"></span><span class="texto">' + esc(p.lineas.join('\n')) + '</span></pre></div>' +
    (p.notas ? '<div class="notas">' + p.notas.map((n) => '<div class="v"><p class="n">' + esc(n.titulo) + '</p><p class="q">' + esc(n.texto) + '</p></div>').join('') + '</div>' : '') + fin,
  anima: (c, p) => {
    const { tl, $, $$, dur } = c, foco = $('.foco'), notas = $$('.v');
    Video.codigo($('.texto'), p.lineas.join('\n'), p.lenguaje);
    entraCabecera(c);
    gsap.set(foco, { y: (p.focos[0] - 1) * 58 });
    tl.from($('.ventana'), { y: 80, opacity: 0, duration: 0.9, ease: 'suave' }, 0.8).from(foco, { opacity: 0, duration: 0.3 }, 1.9);
    const paso = (dur - 3.4) / p.focos.length;
    p.focos.forEach((n, i) => { if (i) tl.to(foco, { y: (n - 1) * 58, duration: 0.4, ease: 'cine' }, 2.2 + i * paso); });
    notas.forEach((n, i) => tl.from(n, { y: 50, opacity: 0, duration: 0.6, ease: 'suave' }, 2.5 + Math.floor((i * p.focos.length) / notas.length) * paso + (p.focos.length === 1 ? i * 1.2 : 0)));
  },
};

T.terminal = {
  campos: { 'antetitulo?': [30, 5], titular: [40, 7], lineas: { min: 1, max: 6, item: [60, 99] }, 'nota?': [52, 10] },
  dur: (p) => 2.6 + p.lineas[0].length / 30 + p.lineas.length * 0.8 + leer(...p.lineas.slice(1)) * 0.35 + (p.nota ? leer(p.nota) : 0) + 1,
  html: (p) => luces(80, 20) + cabecera(p) + '<div class="ventana"><header>terminal</header><pre><span class="indicador">' + (p.lineas[0].startsWith('/') ? '› ' : '$ ') + '</span><span class="orden">' + esc(p.lineas[0].replace(/^\$ /, '')) + '</span>' + p.lineas.slice(1).map((l) => '\n<span class="sale">' + esc(l) + '</span>').join('') + '</pre></div>' + pieNota(p) + fin,
  anima: (c, p) => {
    const { tl, $, $$ } = c, t = 1.6 + p.lineas[0].length / 30 + 0.4;
    entraCabecera(c);
    tl.from($('.ventana'), { y: 80, opacity: 0, duration: 0.9, ease: 'suave' }, 0.8);
    Video.teclear(tl, $('.orden'), { cps: 30, pos: 1.6 });
    if (p.lineas.length > 1) tl.from($$('.sale'), { opacity: 0, x: -16, stagger: 0.8, duration: 0.4 }, t);
    entraPieNota(c, p, t + (p.lineas.length - 1) * 0.8);
  },
};

const beatsFilas = (p) => { let t = 1.4; const b = p.filas.map((f) => { const x = t; t += Math.max(1.2, leer(f[0], f[1]) * 0.8); return x; }); return { b, fin: t }; };
T.filas = {
  campos: { 'antetitulo?': [30, 5], titular: [40, 7], filas: { min: 2, max: 4, par: [[24, 4], [46, 8]] }, 'destaca?': 'indice' },
  dur: (p) => beatsFilas(p).fin + 2,
  clase: 'clara',
  html: (p) => '<div class="fondo luces"></div>' + cabecera(p) + '<div class="filas">' + p.filas.map((f, i) => '<div class="f' + (i === p.destaca ? ' clave' : '') + '"><code>' + esc(f[0]) + '</code><i data-icono="' + (i === p.destaca ? 'alerta' : 'flecha') + '"></i><p>' + esc(f[1]) + '</p></div>').join('') + '</div><div class="fondo grano"></div>',
  anima: (c, p) => {
    const { tl, $$ } = c, filas = $$('.f'), { b, fin } = beatsFilas(p);
    entraCabecera(c);
    b.forEach((t, i) => tl.from(filas[i], { x: 90, opacity: 0, duration: 0.7, ease: 'suave' }, t));
    if (p.destaca != null && filas[p.destaca]) tl.to(filas[p.destaca], { scale: 1.03, duration: 0.6 }, fin).to(filas.filter((_, i) => i !== p.destaca), { opacity: 0.55, duration: 0.6 }, fin);
  },
};

const lado = { titulo: [26, 4], items: { min: 1, max: 3, item: [26, 4] }, veredicto: [20, 3] };
const tLado = (l) => Math.max(2.6, leer(l.titulo, ...l.items, l.veredicto) * 0.8);
T.lados = {
  campos: { 'antetitulo?': [30, 5], titular: [40, 7], izq: lado, der: lado },
  dur: (p) => 1.3 + tLado(p.izq) + tLado(p.der) + 2,
  clase: 'clara',
  html: (p) => '<div class="fondo luces"></div>' + cabecera(p) + '<div class="dos">' + [p.izq, p.der].map((l, i) => '<div class="tarjeta' + (i ? ' fuerte' : '') + '"><h3>' + esc(l.titulo) + '</h3><ul>' + l.items.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul><p class="veredicto">' + esc(l.veredicto) + '</p></div>').join('') + '</div><div class="fondo grano"></div>',
  anima: (c, p) => {
    const { tl, $$ } = c, [a, b] = $$('.tarjeta'), t2 = 1.3 + tLado(p.izq);
    entraCabecera(c);
    [[a, 1.3, -120], [b, t2, 120]].forEach(([el, t, x]) => tl.from(el, { x, opacity: 0, duration: 0.9, ease: 'suave' }, t)
      .from(el.querySelectorAll('li'), { y: 20, opacity: 0, stagger: 0.3, duration: 0.45 }, t + 0.6)
      .from(el.querySelector('.veredicto'), { opacity: 0, y: 30, duration: 0.6 }, t + 1.7));
    tl.to(b, { scale: 1.03, duration: 0.8, ease: 'suave' }, t2 + tLado(p.der)).to(a, { opacity: 0.6, duration: 0.8 }, t2 + tLado(p.der));
  },
};

T.cadena = {
  campos: { 'antetitulo?': [30, 5], titular: [40, 7], pasos: { min: 3, max: 6, item: [22, 3] }, 'nota?': [52, 10] },
  dur: (p) => 1.6 + p.pasos.length * 1.3 + (p.nota ? leer(p.nota) : 0) + 1.5,
  html: (p) => luces(50, 70) + '<div class="fondo rejilla"></div>' + cabecera(p) + '<div class="cadena n' + p.pasos.length + '">' + p.pasos.map((x, i) => '<div class="eslabon"><b>' + (i + 1) + '</b><span>' + esc(x) + '</span></div>').join('') + '</div>' + pieNota(p) + fin,
  anima: (c, p) => {
    const { tl, $, $$ } = c, e = $$('.eslabon');
    entraCabecera(c);
    e.forEach((el, i) => tl.from(el, { scale: 0.6, opacity: 0, duration: 0.55, ease: 'tension' }, 1.4 + i * 1.3).to(el, { borderColor: 'var(--marca)', duration: 0.3 }, 1.7 + i * 1.3));
    entraPieNota(c, p, 1.6 + p.pasos.length * 1.3);
  },
};

T.montones = {
  campos: { 'antetitulo?': [30, 5], titular: [40, 7], columnas: { min: 3, max: 3, item: [20, 3] }, piezas: { min: 3, max: 6, item: { texto: [40, 6], columna: 'indice3' } } },
  dur: (p) => 2 + p.piezas.reduce((n, x) => n + Math.max(1.1, leer(x.texto) * 0.7), 0) + 2,
  html: (p) => luces(50, 20) + '<div class="fondo puntos"></div>' + cabecera(p) + '<div class="montones">' + p.columnas.map((col, i) => '<div class="monton"><h3>' + esc(col) + '</h3>' + p.piezas.map((x, n) => (x.columna === i ? '<p class="pieza" data-n="' + n + '">' + esc(x.texto) + '</p>' : '')).join('') + '</div>').join('') + '</div>' + fin,
  anima: (c, p) => {
    const { tl, $, $$ } = c;
    entraCabecera(c);
    tl.from($$('.monton'), { y: 60, opacity: 0, stagger: 0.15, duration: 0.7, ease: 'suave' }, 1.1);
    let t = 2;
    p.piezas.forEach((x, i) => { tl.from($('.pieza[data-n="' + i + '"]'), { y: -200, opacity: 0, duration: 0.6, ease: 'tension' }, t); t += Math.max(1.1, leer(x.texto) * 0.7); });
  },
};

T.cierre = {
  campos: { frases: { min: 3, max: 3, item: [30, 5] }, 'resalta?': [30, 5] },
  dur: (p) => Math.max(5.2, 1.5 + leer(...p.frases) + 1),
  html: (p) => luces(50, 30) + '<div class="fondo rejilla"></div><div class="centro"><div class="frases titular m">' + p.frases.map((f, i) => '<div>' + (i === p.frases.findIndex((x) => p.resalta && x.includes(p.resalta)) ? marca(f, p.resalta) : esc(f)) + '</div>').join('') + '</div></div>' + fin,
  anima: ({ tl, $, $$, dur }) => {
    tl.from($$('.frases > div'), { y: 70, opacity: 0, filter: 'blur(10px)', stagger: 0.6, duration: 0.9, ease: 'suave' }, 0.6);
    entraResalte(tl, $('.resalte'), 2.4);
    tl.to($('.frases'), { scale: 1.04, duration: dur, ease: 'none' }, 0).to($('.centro'), { opacity: 0, duration: 0.5, ease: 'power2.in' }, dur - 0.5);
  },
};

/* ---------- Comprobación de la forma del guion ---------- */
function revisaCampo(v, regla, ruta, err) {
  if (regla === 'indice' || regla === 'indice3') { if (!Number.isInteger(v) || v < 0 || v > (regla === 'indice3' ? 2 : 3)) err.push(ruta + ': número entero, contando desde 0'); return; }
  if (Array.isArray(regla)) {
    if (typeof regla[0] === 'string') { if (!regla.includes(v)) err.push(ruta + ': usa uno de ' + regla.join(', ')); return; }
    if (typeof v !== 'string' || !v.trim()) { err.push(ruta + ': falta el texto'); return; }
    if (v.length > regla[0]) err.push(ruta + ': ' + v.length + ' caracteres; máximo ' + regla[0] + ' («' + v + '»)');
    if (palabras(v) > regla[1]) err.push(ruta + ': ' + palabras(v) + ' palabras; máximo ' + regla[1] + ' («' + v + '»)');
    return;
  }
  if ('min' in regla) {
    if (!Array.isArray(v) || v.length < regla.min || v.length > regla.max) { err.push(ruta + ': lista de ' + regla.min + ' a ' + regla.max + ' elementos'); return; }
    v.forEach((x, i) => {
      const r = ruta + '[' + i + ']';
      if (regla.numero) { if (!Number.isInteger(x) || x < 1) err.push(r + ': número de línea, desde 1'); }
      else if (regla.par) { if (!Array.isArray(x) || x.length !== 2) err.push(r + ': dos textos [valor, qué hacer]'); else x.forEach((y, k) => revisaCampo(y, regla.par[k], r + '[' + k + ']', err)); }
      else if (Array.isArray(regla.item)) revisaCampo(x, regla.item, r, err);
      else revisaObjeto(x, regla.item, r, err);
    });
    return;
  }
  revisaObjeto(v, regla, ruta, err);
}
function revisaObjeto(o, campos, ruta, err) {
  if (!o || typeof o !== 'object') { err.push(ruta + ': falta el objeto'); return; }
  const nombres = Object.keys(campos).map((k) => k.replace('?', ''));
  for (const k of Object.keys(o)) if (k !== 'tipo' && !(k === 'voz' && o.tipo) && !nombres.includes(k)) err.push(ruta + '.' + k + ': campo desconocido; hay ' + nombres.join(', '));
  for (const [k, regla] of Object.entries(campos)) {
    const n = k.replace('?', '');
    if (o[n] === undefined) { if (!k.endsWith('?')) err.push(ruta + '.' + n + ': falta'); }
    else revisaCampo(o[n], regla, ruta + '.' + n, err);
  }
}
const RAIZ = ['etiqueta', 'idioma', 'marca', 'logo', 'colores', 'duracion', 'planos', 'locucion'];
const COLORES = ['oscuro', 'claro', 'marca', 'marca-fuerte'];
function forma(g) {
  const err = [];
  if (!g || !Array.isArray(g.planos) || !g.planos.length) return ['El guion necesita una lista «planos».'];
  if (!g.etiqueta) err.push('Falta «etiqueta».');
  for (const k of Object.keys(g)) if (!RAIZ.includes(k)) err.push('«' + k + '»: campo desconocido; hay ' + RAIZ.join(', '));
  if (g.colores !== undefined) {
    if (!g.colores || typeof g.colores !== 'object') err.push('«colores»: un objeto con ' + COLORES.join(', '));
    else for (const [k, v] of Object.entries(g.colores)) if (!COLORES.includes(k) || !/^#[0-9a-f]{6}$/i.test(v)) err.push('«colores.' + k + '»: usa ' + COLORES.join(', ') + ' con un color #rrggbb');
  }
  if (g.duracion !== undefined && !(Array.isArray(g.duracion) && g.duracion.length === 2 && g.duracion.every((n) => n > 0) && g.duracion[0] < g.duracion[1])) err.push('«duracion»: [mínimo, máximo] en segundos');
  if (g.logo !== undefined && !/^[\w-]+\.(svg|png|webp|jpg)$/.test(g.logo)) err.push('«logo»: una imagen de la carpeta del vídeo');
  g.planos.forEach((p, i) => {
    const r = 'planos[' + i + '] (' + (p && p.tipo) + ')';
    if (!p || !Object.hasOwn(T, p.tipo)) err.push(r + ': tipo desconocido; hay ' + Object.keys(T).join(', '));
    else revisaObjeto(p, T[p.tipo].campos, r, err);
    if (p && Array.isArray(p.focos) && Array.isArray(p.lineas) && p.focos.some((n) => n > p.lineas.length)) err.push(r + ': un foco señala una línea que no existe');
  });
  const conVoz = g.planos.filter((p) => p && p.voz !== undefined);
  if (conVoz.length && conVoz.length !== g.planos.length) err.push('«voz»: ponla en todos los planos o en ninguno.');
  conVoz.forEach((p) => { if (typeof p.voz !== 'string' || !p.voz.trim() || p.voz.length > 220) err.push('«voz» (' + p.tipo + '): una frase de 1 a 220 caracteres.'); });
  return err;
}

/* ---------- Montaje ---------- */
const ENTRADAS = ['barrido', 'fundido', 'empuje', 'cortina', 'subida', 'zoom'];
// La voz empieza VOZ_ENTRA segundos después del plano y deja VOZ_AIRE antes de acabar (incluye la transición).
const VOZ_ENTRA = 0.5, VOZ_AIRE = 0.8;
// Con qué transición entra cada plano (el primero, ninguna). Lo usan los tiempos y el montaje.
function entradas(g) {
  let usadas = 0;
  return g.planos.map((p, i) => (!i ? '' : p.tipo === 'cierre' ? 'iris' : ENTRADAS[usadas++ % ENTRADAS.length]));
}
// Cuánto puede durar el vídeo: «duracion» del guion o, si no la da, de 30 a 90 s.
const limites = (g) => (Array.isArray(g.duracion) ? g.duracion : [30, 90]);
// Duración de cada plano; si el total se queda algo corto, se reparte lo que falta entre todos.
function duraciones(g) {
  const hablado = (g.locucion && g.locucion.duraciones) || [];
  const d = g.planos.map((p, i) => Math.max(T[p.tipo].dur(p), hablado[i] ? VOZ_ENTRA + hablado[i] + VOZ_AIRE : 0));
  // Las transiciones que solapan restan 0,7 s; el barrido (la primera) y el cierre en iris se cuentan aparte.
  const solapes = entradas(g).map((e) => (e && e !== 'barrido' ? 0.7 : 0));
  const solape = solapes.reduce((a, b) => a + b, 0);
  const total = () => d.reduce((a, b) => a + b, 0) - solape;
  const min = limites(g)[0], falta = min - total();
  if (falta > 0 && falta < min * 0.2) d.forEach((_, i) => (d[i] += (falta + 0.3) / d.length));
  const planos = d.map((x) => Math.round(x * 10) / 10);
  let t = 0;
  const voces = planos.map((x, i) => { const ini = t - solapes[i]; t = ini + x; return ini + VOZ_ENTRA; });
  return { planos, voces, poster: Math.min(3.6, planos[0] - 0.5), total: planos.reduce((a, b) => a + b, 0) - solape };
}
let actual = null;
function construir(g, raiz) {
  for (const [k, v] of Object.entries(g.colores || {})) document.documentElement.style.setProperty('--' + k, v);
  const { planos, poster } = duraciones(g), transiciones = entradas(g);
  raiz.innerHTML = g.planos.map((p, i) => {
    const tipo = T[p.tipo];
    const entrada = transiciones[i];
    return '<section class="escena' + (tipo.clase ? ' ' + tipo.clase : '') + ' plano-' + p.tipo + '" id="p' + i + '" data-dur="' + planos[i] + '"' + (entrada ? ' data-entrada="' + entrada + '"' : '') + '>' + tipo.html(p, g) + '</section>';
  }).join('') + (g.logo || g.marca ? '<div class="marca">' + (g.logo ? '<img src="' + esc(g.logo) + '" alt="" height="40">' : '') + esc(g.marca || '') + '</div>' : '') + '<div class="progreso"></div>';
  raiz.dataset.poster = poster;
  actual = g;
}
function registrar(V) {
  if (!actual) return;
  V.global(({ tl, total }) => tl.fromTo('.progreso', { scaleX: 0 }, { scaleX: 1, duration: total, ease: 'none' }, 0));
  actual.planos.forEach((p, i) => V.escena('p' + i, (c) => T[p.tipo].anima(c, p)));
}

const api = { tipos: T, forma, duraciones, limites, construir, registrar, palabras };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else window.Planos = api;
})();
