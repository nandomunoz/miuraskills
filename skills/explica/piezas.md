# Pieces

What the engine offers. A full video that uses it is in `ejemplo/index.html`.

## Skeleton

```html
<main id="video" data-ancho="1920" data-alto="1080" data-fps="30" data-poster="2.5">
  <section class="escena" id="idea" data-dur="6" data-entrada="barrido">
    <div class="fondo luces"></div><div class="fondo rejilla"></div>
    … content …
    <div class="fondo vineta"></div><div class="fondo grano"></div>
  </section>
  <div class="progreso"></div>          <!-- outside the scenes: always visible -->
</main>
<script>
Video.escena('idea', ({ tl, $, $$, dur, el }) => {
  tl.from($('.titular'), { y: 50, opacity: 0, duration: 0.8, ease: 'suave' }, 0.6);
});
Video.global(({ tl, total }) => { /* animations that cross the whole video */ });
</script>
```

- `data-dur`: seconds of the shot. `data-entrada`: `corte`, `fundido`, `empuje`, `subida`, `cortina`, `iris`, `zoom` or `barrido`. `data-trans`: length of the transition (0.7 s by default). `data-color`: colour of the `barrido` panel.
- Transitions that overlap (all but `corte` and `barrido`) take their length off the total.
- `$` and `$$` search inside the scene. `tl` is at 0 when the shot enters.
- `class="escena clara"` turns the theme to a light background.
- A scene is a flex column with 96 px of margin above and below and 120 px on the sides. For a vertical video: `data-ancho="1080" data-alto="1920"`.
- To take an element out of the column, give it `abs` or `position: absolute !important`: direct children of a scene are `relative`.

## Styles

| Class | What it is |
| --- | --- |
| `fondo luces`, `rejilla`, `puntos`, `vineta`, `grano` | Background layers. `luces` takes `--lx` and `--ly` (position of the light), which can be animated |
| `centro`, `fila`, `col`, `dos`, `crece`, `abs` | Layout |
| `titular` (`m`, `s`), `entradilla`, `antetitulo`, `nota`, `mono`, `acento`, `tenue` | Text |
| `resalte` (`lleno`) | Marker underline. Animate `--r` from 0 to 1 |
| `pildora` (`llena`, `l`, `bien`, `mal`) | Label |
| `tarjeta` | Box with `h3` and `p` |
| `nodo` (`acento`) | Diagram box with icon, name and `small` |
| `ventana` | Editor or terminal: `<header>name</header><pre>…</pre>`. `pre.s` is smaller |
| `bocadillo` (`der`, `ia`) | Speech bubble. The tail is at the bottom left, or right with `der` |
| `rotulo` | Lower third: `<b>01</b><span>Text</span>` |
| `puntos-lista` | Bullet list |
| `progreso`, `marca` | Fixed progress bar and logo |

Colours by role, which a `clara` scene inverts: `--fondo`, `--fondo-2`, `--tinta`, `--tinta-2`, `--tinta-3`, `--acento`, `--sobre-acento`, `--linea`, `--bien`, `--mal`. Fixed colours: `--oscuro`, `--oscuro-2`, `--oscuro-3`, `--claro`, `--papel`, `--marca`, `--marca-fuerte`, `--apoyo`. Fonts: `--f-titular`, `--f-texto`, `--f-mono`.

## GSAP

GSAP 3 is loaded with SplitText, DrawSVG, MotionPath, MorphSVG and CustomEase. Curves of its own: `suave`, `tension`, `cine` and `salida`.

```js
// Text by letters, words or lines. With mask, lines come out from behind an edge.
const t = SplitText.create($('.titular'), { type: 'words,chars' });
tl.from(t.chars, { yPercent: 70, opacity: 0, filter: 'blur(14px)', stagger: 0.028, duration: 0.9, ease: 'suave' }, 0.4);
const l = SplitText.create($('.entradilla'), { type: 'lines', mask: 'lines' });
tl.from(l.lines, { yPercent: 105, stagger: 0.12, duration: 0.9, ease: 'suave' }, 1.5);

tl.from($('.resalte'), { '--r': 0, duration: 0.7, ease: 'expo.inOut' }, 1.4);      // underline
tl.from($('path'), { drawSVG: 0, duration: 1.2, ease: 'power2.inOut' }, 2);         // a stroke that draws itself
tl.to($('.punto'), { motionPath: { path: '#ruta', align: '#ruta', alignOrigin: [0.5, 0.5] }, duration: 2, ease: 'none' }, 3);
tl.to($('#a'), { morphSVG: '#b', duration: 0.8 }, 4);                               // one shape becomes another
tl.to($('.bloque'), { scale: 1.035, duration: dur, ease: 'none' }, 0);              // slow drift of the whole shot
```

## `Video` helpers

```js
const { teclear, codigo, contar, camara, conectar, trazar, caja } = Video;
```

- **`codigo(el, source?, lang?)`** colours the content of a `<pre>`. Languages: `js` (also TypeScript and JSON), `sh`, `yaml`, `py` and `texto`. Without `source` it uses the text of the element and removes its common indent. To mark a line, wrap it in `<span class="linea-marcada">` after colouring, or write the HTML by hand with the classes `tk-k`, `tk-s`, `tk-n`, `tk-c`, `tk-f` and `tk-p`.
- **`teclear(tl, el, { cps, dur, pos, cursor })`** types the text and keeps its colours. `cps`: characters per second (16 for a command, 40 for long code).
- **`contar(tl, el, to, { desde, dur, pos, decimales, formato })`** animates a number.
- **`camara(mundo, { x, y, zoom })`** turns a `<div class="mundo">` (1920×1080, children in absolute position) into a canvas with a camera. `x` and `y` are the point at the centre of the frame.
  - `cam.a(tl, { x, y, zoom, giro }, dur, pos)` moves it.
  - `cam.enfocar(tl, element, { aire, dur, pos })` frames an element.
  - `cam.general(tl, dur, pos)` goes back to the wide shot.
  - What must not move with the camera (captions, labels) goes outside the `mundo`.
- **`conectar(a, b, { clase, curva, flecha, lado })`** makes an SVG arrow between two elements of the same scene or `mundo` and returns its `<path>`. Classes: `acento` and `fino`.
- **`trazar(tl, path, { dur, pos })`** draws that connector and ends with the arrowhead.
- **`caja(el, ancestor)`** gives `{ x, y, w, h, cx, cy }` in pixels of the canvas.
- **`Video.cadaFotograma((t, tEscena, escena) => …)`** to paint a `<canvas>` or move Three.js. It must depend on `t` only.

## Drawing kit

```html
<i data-icono="terminal" class="l"></i>
<div data-kit="persona" data-pelo="melena" data-ropa="var(--apoyo)" data-color-pelo="#2b1d3a" style="width:540px"></div>
<div data-kit="agente" style="width:540px"></div>
```

- **Icons** (sizes `s`, normal and `l`; they take the colour of the text): archivo, documento, carpeta, terminal, codigo, engranaje, herramienta, check, equis, rayo, candado, escudo, lupa, nube, datos, usuario, reloj, flecha, bucle, chispa, mensaje, alerta, play, libro, bombilla, diana.
- **Persona**: `data-pelo` (corto, melena, rizado, mono, calvo), `data-piel`, `data-color-pelo`, `data-ropa`. Vary hair, skin and clothes between videos.
- **Gestures**: `Kit.gesto(tl, el, name, pos)`. Persona: neutro, contento, duda, sorpresa, agobio, enfado. Agente: neutro, contento, pensando, alerta, dormido.
- `Kit.hablar(tl, el, dur, pos)`, `Kit.parpadeo(tl, el, pos)` and `Kit.respirar(tl, el, dur, pos)`. A blink every 3 or 4 s and breathing during the whole shot keep a still character alive.

A dialogue:

```js
tl.from(persona, { y: 420, duration: 0.9, ease: 'tension' }, 0.35);
Kit.respirar(tl, persona, dur - 1.3, 1.3);
tl.from(bocadillo, { scale: 0, opacity: 0, duration: 0.5, ease: 'tension' }, 1.3);
Kit.hablar(tl, persona, 0.9, 1.35);
Kit.gesto(tl, persona, 'duda', 4.4);
```

## Common failures

- **An element is seen before it enters.** `from` and `fromTo` hide it from the start; `to` does not. If something starts hidden and appears with `to`, use `gsap.set(el, { opacity: 0 })` when the scene is set up.
- **Two animations on the same property** of the same element overwrite each other. Animate a wrapper for the drift and the element for the entry.
- **`filter: blur`** looks good when text enters, but it is slow: do not leave it looping.
- **The camera cuts a text.** Normal inside a `mundo`, and `--revisar` does not report it. Check it on the contact sheet.
- **A `pre` starts with an empty line.** Put the content right after the opening tag, or use `codigo()`.
