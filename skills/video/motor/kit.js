/* Kit de ilustración: iconos de trazo, una persona y un agente con gestos animables.
   En el HTML:  <i data-icono="terminal" class="l"></i>
                <div data-kit="persona" data-pelo="melena" data-ropa="var(--bien-base)" style="width:420px"></div>
                <div data-kit="agente" style="width:380px"></div>
   En la escena: Kit.gesto(tl, el, 'sorpresa', 1.2);  Kit.parpadeo(tl, el, 2);  Kit.hablar(tl, el, 1.5, 3); */
(() => {
  'use strict';
  const ICONOS = {
    archivo: 'M6 3h8l4 4v14H6z M14 3v4h4',
    documento: 'M6 3h12v18H6z M9 8h6 M9 12h6 M9 16h4',
    carpeta: 'M3 6h6l2 2h10v11H3z',
    terminal: 'M3 5h18v14H3z M7 10l3 2-3 2 M12.5 15h4.5',
    codigo: 'M8 7l-5 5 5 5 M16 7l5 5-5 5 M13.5 5l-3 14',
    engranaje: 'M12 8.5a3.5 3.5 0 1 0 0 7a3.5 3.5 0 0 0 0-7z M12 2v3 M12 19v3 M2 12h3 M19 12h3 M4.9 4.9l2.2 2.2 M16.9 16.9l2.2 2.2 M4.9 19.1l2.2-2.2 M16.9 7.1l2.2-2.2',
    herramienta: 'M15 4a5 5 0 0 0-4.6 6.9L3 18.3 5.7 21l7.4-7.4A5 5 0 0 0 20 9l-3 3-3-1-1-3 3-3a5 5 0 0 0-1-1z',
    check: 'M4 12.5l5 5L20 6.5',
    equis: 'M6 6l12 12 M18 6L6 18',
    rayo: 'M13 2L4 14h7l-1 8 9-12h-7z',
    candado: 'M6 11h12v10H6z M8.5 11V7.5a3.5 3.5 0 0 1 7 0V11',
    escudo: 'M12 3l8 3v6c0 4.5-3.2 7.8-8 9-4.8-1.2-8-4.5-8-9V6z',
    lupa: 'M10.5 4a6.5 6.5 0 1 0 0 13a6.5 6.5 0 0 0 0-13z M15.5 15.5L21 21',
    nube: 'M7 18a4 4 0 0 1-.5-7.97A5.5 5.5 0 0 1 17 9.5a4.25 4.25 0 0 1 .5 8.5z',
    datos: 'M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3z M4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6 M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6',
    usuario: 'M12 4a4 4 0 1 0 0 8a4 4 0 0 0 0-8z M4 21c0-4 3.6-6 8-6s8 2 8 6',
    reloj: 'M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18z M12 7v5l3.5 2',
    flecha: 'M4 12h16 M14 6l6 6-6 6',
    bucle: 'M4 12a8 8 0 0 1 14-5.3L20 9 M20 4v5h-5 M20 12a8 8 0 0 1-14 5.3L4 15 M4 20v-5h5',
    chispa: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z',
    mensaje: 'M4 5h16v11H9l-5 4z',
    alerta: 'M12 3l10 18H2z M12 10v5 M12 18v.5',
    play: 'M7 4l13 8-13 8z',
    libro: 'M4 5c3-1.5 6-1.5 8 0c2-1.5 5-1.5 8 0v14c-3-1.5-6-1.5-8 0c-2-1.5-5-1.5-8 0z M12 5v14',
    bombilla: 'M9 18h6 M10 21h4 M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z',
    diana: 'M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18z M12 7.5a4.5 4.5 0 1 0 0 9a4.5 4.5 0 0 0 0-9z M12 11.5v1',
  };
  const icono = (n, clase = '') => {
    if (!ICONOS[n]) throw new Error('Icono desconocido: ' + n + '. Hay: ' + Object.keys(ICONOS).join(', '));
    return '<svg class="icono ' + clase + '" viewBox="0 0 24 24" aria-hidden="true"><path d="' + ICONOS[n] + '"/></svg>';
  };

  const PELOS = {
    corto: 'M118 206 C104 120 150 84 204 86 C262 88 296 126 282 206 C274 170 262 150 236 142 C198 156 150 150 132 164 C124 176 120 190 118 206 Z',
    melena: 'M112 300 C92 220 96 118 160 92 C232 66 300 110 296 200 C294 240 296 270 288 300 L266 300 C276 250 274 190 250 150 C214 166 160 160 140 172 C128 210 128 256 136 300 Z',
    rizado: 'M120 200 C92 186 96 148 118 138 C112 108 144 88 166 98 C178 72 222 72 236 96 C262 86 290 110 282 138 C304 150 304 188 280 200 C278 176 268 158 250 150 C214 164 160 158 140 170 C128 178 122 188 120 200 Z',
    mono: 'M118 206 C104 120 150 84 204 86 C262 88 296 126 282 206 C274 170 262 150 236 142 C198 156 150 150 132 164 C124 176 120 190 118 206 Z M176 84 a26 26 0 1 1 48 0 Z',
    calvo: '',
  };
  function persona({ pelo = 'corto', piel = '#f1c9a5', colorPelo = '#3a2a22', ropa = 'var(--marca-fuerte)', id = '' } = {}) {
    return '<svg class="personaje persona" viewBox="0 0 400 470" ' + (id ? 'id="' + id + '"' : '') + '>' +
      '<path class="torso" d="M40 470 C40 372 110 336 200 336 C290 336 360 372 360 470 Z" fill="' + ropa + '"/>' +
      '<path d="M158 340 C170 372 230 372 242 340 Z" fill="' + piel + '" style="filter:brightness(.86)"/>' +
      '<g class="cabeza">' +
        '<rect x="174" y="270" width="52" height="84" rx="24" fill="' + piel + '" style="filter:brightness(.86)"/>' +
        '<rect x="106" y="188" width="24" height="46" rx="12" fill="' + piel + '"/><rect x="270" y="188" width="24" height="46" rx="12" fill="' + piel + '"/>' +
        '<rect x="118" y="104" width="164" height="200" rx="80" fill="' + piel + '"/>' +
        (PELOS[pelo] ? '<path class="pelo" d="' + PELOS[pelo] + '" fill="' + colorPelo + '"/>' : '') +
        '<g class="cara">' +
          '<path class="ceja ceja-i" d="M150 190 Q166 182 182 190" fill="none" stroke="' + colorPelo + '" stroke-width="7" stroke-linecap="round"/>' +
          '<path class="ceja ceja-d" d="M218 190 Q234 182 250 190" fill="none" stroke="' + colorPelo + '" stroke-width="7" stroke-linecap="round"/>' +
          '<ellipse class="ojo ojo-i" cx="166" cy="218" rx="9" ry="11" fill="#24151a"/><ellipse class="ojo ojo-d" cx="234" cy="218" rx="9" ry="11" fill="#24151a"/>' +
          '<path class="boca" d="M176 262 Q200 274 224 262" fill="none" stroke="#24151a" stroke-width="7" stroke-linecap="round"/>' +
          '<ellipse class="boca-abierta" cx="200" cy="266" rx="15" ry="13" fill="#24151a" opacity="0"/>' +
        '</g>' +
      '</g></svg>';
  }
  function agente({ cuerpo = 'var(--oscuro-3)', borde = 'var(--apoyo)', luz = 'var(--marca)', id = '' } = {}) {
    return '<svg class="personaje agente" viewBox="0 0 400 470" ' + (id ? 'id="' + id + '"' : '') + '>' +
      '<path class="torso" d="M96 470 C96 392 140 364 200 364 C260 364 304 392 304 470 Z" fill="' + cuerpo + '" stroke="' + borde + '" stroke-width="6"/>' +
      '<circle class="piloto" cx="200" cy="424" r="12" fill="' + luz + '"/>' +
      '<g class="cabeza">' +
        '<path class="antena" d="M200 112 V70" stroke="' + borde + '" stroke-width="6" stroke-linecap="round"/><circle class="antena-luz" cx="200" cy="60" r="14" fill="' + luz + '"/>' +
        '<rect x="62" y="196" width="24" height="64" rx="12" fill="' + borde + '"/><rect x="314" y="196" width="24" height="64" rx="12" fill="' + borde + '"/>' +
        '<rect x="80" y="112" width="240" height="232" rx="72" fill="' + cuerpo + '" stroke="' + borde + '" stroke-width="6"/>' +
        '<rect x="112" y="164" width="176" height="124" rx="44" fill="#0b0506"/>' +
        '<g class="cara">' +
          '<rect class="ojo ojo-i" x="150" y="200" width="28" height="52" rx="14" fill="' + luz + '"/><rect class="ojo ojo-d" x="222" y="200" width="28" height="52" rx="14" fill="' + luz + '"/>' +
        '</g>' +
      '</g></svg>';
  }

  // Cada gesto es un juego de valores; pasar de uno a otro es un tween, así que se puede buscar cualquier instante.
  const GESTOS = {
    persona: {
      neutro:    { boca: 6,   ojos: 1,    cejaY: 0,   giroI: 0,   giroD: 0,  abierta: 0, cabeza: 0 },
      contento:  { boca: 20,  ojos: 0.78, cejaY: -4,  giroI: 0,   giroD: 0,  abierta: 0, cabeza: -3 },
      duda:      { boca: -4,  ojos: 1,    cejaY: -8,  giroI: -4,  giroD: 14, abierta: 0, cabeza: 6 },
      sorpresa:  { boca: 0,   ojos: 1.25, cejaY: -16, giroI: 0,   giroD: 0,  abierta: 1, cabeza: 0 },
      agobio:    { boca: -14, ojos: 1.05, cejaY: -6,  giroI: -16, giroD: 16,  abierta: 0, cabeza: 4 },
      enfado:    { boca: -12, ojos: 0.7,  cejaY: 8,   giroI: 16,  giroD: -16, abierta: 0, cabeza: 0 },
    },
    agente: {
      neutro:    { sy: 1,    sx: 1,   x: 0,   y: 0,   cabeza: 0 },
      contento:  { sy: 0.42, sx: 1.2, x: 0,   y: -6,  cabeza: -4 },
      pensando:  { sy: 0.8,  sx: 1,   x: -16, y: -14, cabeza: 6 },
      alerta:    { sy: 1.22, sx: 1.1, x: 0,   y: 0,   cabeza: 0 },
      dormido:   { sy: 0.12, sx: 1.3, x: 0,   y: 10,  cabeza: 8 },
    },
  };
  const svgDe = (el) => (el.matches('svg.personaje') ? el : el.querySelector('svg.personaje'));
  function gesto(tl, el, nombre, pos, dur = 0.35) {
    const s = svgDe(el), tipo = s.classList.contains('agente') ? 'agente' : 'persona', g = GESTOS[tipo][nombre];
    if (!g) throw new Error('Gesto desconocido «' + nombre + '» para ' + tipo + '. Hay: ' + Object.keys(GESTOS[tipo]).join(', '));
    const o = { duration: dur, ease: 'back.out(2)' }, c = '50% 50%';
    const sub = gsap.timeline();
    if (tipo === 'persona') {
      sub.to(s.querySelector('.boca'), { attr: { d: 'M176 262 Q200 ' + (262 + g.boca * 1.6) + ' 224 262' }, opacity: g.abierta ? 0 : 1, ...o }, 0)
        .to(s.querySelector('.boca-abierta'), { opacity: g.abierta, scale: g.abierta || 0.4, transformOrigin: c, ...o }, 0)
        .to(s.querySelectorAll('.ojo'), { scaleY: g.ojos, transformOrigin: c, ...o }, 0)
        .to(s.querySelector('.ceja-i'), { y: g.cejaY, rotation: g.giroI, transformOrigin: c, ...o }, 0)
        .to(s.querySelector('.ceja-d'), { y: g.cejaY, rotation: g.giroD, transformOrigin: c, ...o }, 0);
    } else {
      sub.to(s.querySelectorAll('.ojo'), { scaleY: g.sy, scaleX: g.sx, x: g.x, y: g.y, transformOrigin: c, ...o }, 0);
    }
    sub.to(s.querySelector('.cabeza'), { rotation: g.cabeza, transformOrigin: '50% 85%', duration: dur * 1.6, ease: 'back.out(1.6)' }, 0);
    tl.add(sub, pos);
    return tl;
  }
  function parpadeo(tl, el, pos) {
    const ojos = svgDe(el).querySelectorAll('.ojo');
    const sub = gsap.timeline();
    sub.to(ojos, { scaleY: 0.08, transformOrigin: '50% 50%', duration: 0.07, ease: 'power1.in' }).to(ojos, { scaleY: () => 1, duration: 0.12, ease: 'power1.out' });
    tl.add(sub, pos);
    return tl;
  }
  // La persona mueve la boca; el agente hace latir la antena.
  function hablar(tl, el, dur = 1.2, pos) {
    const s = svgDe(el), sub = gsap.timeline(), n = Math.max(2, Math.round(dur / 0.16));
    if (s.classList.contains('agente')) {
      sub.to(s.querySelector('.antena-luz'), { scale: 1.5, transformOrigin: '50% 50%', duration: dur / n / 2, ease: 'sine.inOut', repeat: n * 2 - 1, yoyo: true })
        .to(s.querySelector('.piloto'), { opacity: 0.35, duration: dur / n / 2, ease: 'sine.inOut', repeat: n * 2 - 1, yoyo: true }, 0);
    } else {
      const ab = s.querySelector('.boca-abierta'), bo = s.querySelector('.boca');
      sub.set(bo, { opacity: 0 }, 0).set(ab, { opacity: 1, scaleX: 0.9, transformOrigin: '50% 50%' }, 0)
        .fromTo(ab, { scaleY: 0.25 }, { scaleY: 0.95, duration: dur / n / 2, ease: 'sine.inOut', repeat: n * 2 - 1, yoyo: true }, 0)
        .set(ab, { opacity: 0 }, dur).set(bo, { opacity: 1 }, dur);
    }
    tl.add(sub, pos);
    return tl;
  }
  // Respiración continua: flotación lenta de todo el personaje durante dur segundos.
  function respirar(tl, el, dur, pos = 0, amplitud = 8) {
    const ciclos = Math.max(1, Math.round(dur / 2.4));
    tl.to(svgDe(el), { y: -amplitud, duration: dur / ciclos / 2, ease: 'sine.inOut', repeat: ciclos * 2 - 1, yoyo: true }, pos);
    return tl;
  }

  for (const i of document.querySelectorAll('[data-icono]')) i.outerHTML = icono(i.dataset.icono, i.className);
  for (const d of document.querySelectorAll('[data-kit]')) {
    const o = { ...d.dataset }; delete o.kit;
    d.innerHTML = d.dataset.kit === 'agente' ? agente(o) : persona(o);
  }
  window.Kit = { icono, persona, agente, gesto, parpadeo, hablar, respirar, ICONOS, GESTOS };
})();
