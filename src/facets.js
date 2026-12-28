// El toro del logo partido en triángulos. Se dibuja la mitad y se refleja.
import { calm, clamp } from "./utils.js";

const HALF = {
  head: [
    [[32, 16.8], [25.4, 15.7], [32, 28]], [[25.4, 15.7], [22.2, 23.6], [32, 28]],
    [[22.2, 23.6], [20.4, 26], [21.7, 30.2]], [[22.2, 23.6], [21.7, 30.2], [32, 28]],
    [[21.7, 30.2], [31.1, 36], [32, 28]], [[32, 28], [31.1, 36], [32, 36]],
    [[20.4, 26], [20, 31.4], [21.7, 30.2]], [[20, 31.4], [21.7, 30.2], [25.5, 36]],
    [[20, 31.4], [25.5, 36], [22.6, 39.6]], [[25.5, 36], [31.1, 36], [22.6, 39.6]],
    [[31.1, 36], [32, 36], [32, 42]], [[31.1, 36], [32, 42], [22.6, 39.6]],
    [[22.6, 39.6], [20, 44], [23.6, 43.6]], [[22.6, 39.6], [23.6, 43.6], [32, 42]],
    [[23.6, 43.6], [28.6, 46.1], [32, 42]], [[20, 44], [23.6, 43.6], [23.6, 51]],
    [[23.6, 43.6], [26, 47.6], [23.6, 51]], [[26, 47.6], [23.6, 51], [28, 53]],
    [[26, 47.6], [28.6, 46.1], [28, 53]], [[28.6, 46.1], [32, 42], [32, 53]],
    [[28.6, 46.1], [28, 53], [32, 53]],
    [[8.6, 28.6], [20.4, 26], [20, 31.4]], [[8.6, 28.6], [20, 31.4], [13, 32.6]],
  ],
  horn: [
    [[25.4, 15.7], [22.2, 23.6], [15.4, 15.7]], [[15.4, 15.7], [22.2, 23.6], [9, 23.6]],
    [[10, 12.4], [15.4, 15.7], [9, 23.6]], [[2.6, 14], [10, 12.4], [9, 23.6]],
    [[6.4, 3], [10, 12.4], [2.6, 14]],
  ],
};
const flip = (shape, by = 0) => shape.map(([x, y]) => [64 - x + by, y]);
const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));

const TONES = {
  skin: [[18, 5, 9], [92, 18, 34]],
  horn: [[196, 188, 190], [255, 255, 255]],
};
// El toro en negativo: claro, con el cuerno oscuro.
const NEGATIVE = { skin: [[172, 158, 163], [255, 255, 255]], horn: TONES.skin };
const CONTRAST = { skin: [[190, 190, 190], [255, 255, 255]], horn: [[255, 212, 0], [255, 236, 110]] };

const SHAPES = [
  ...HALF.head.flatMap((s) => [[s, "skin"], [flip(s), "skin"]]),
  ...HALF.horn.map((s) => [s, "skin"]),
  ...HALF.horn.map((s) => [flip(s, 1.7), "horn"]),
];
// Lo que pinta la plantilla; al montarse, facets() les da luz y movimiento.
export const POINTS = SHAPES.map(([shape]) => shape.map((p) => p.join(",")).join(" "));

export function facets(svg, { negative = false } = {}) {
  let tones = negative ? NEGATIVE : TONES;
  const parts = SHAPES.map(([shape, tone], i) => {
    const node = svg.children[i];
    const cx = (shape[0][0] + shape[1][0] + shape[2][0]) / 3;
    const cy = (shape[0][1] + shape[1][1] + shape[2][1]) / 3;
    const seed = Math.abs(Math.sin(i * 91.7) * 43758.5) % 1;
    const dx = (cx - 33) / 30;
    const dy = (cy - 28) / 26;
    // La cara es convexa: cada plano mira hacia fuera, con un poco de desorden.
    const n = [dx * 1.1 + (seed - 0.5) * 0.7, dy * 0.9 + (((seed * 7) % 1) - 0.5) * 0.7, 0.75];
    const size = Math.hypot(...n);
    return { node, shape, tone, cx, cy, dx, dy, seed, n: n.map((v) => v / size) };
  });

  // Las 56 piezas llenan una rejilla de 7 × 4 casillas partidas en dos. A cada
  // una le toca un hueco cercano, para que los caminos no se crucen de más.
  const COLS = 7;
  const ROWS = 4;
  let rect = { x: 0, y: 0, width: 1, height: 1 };
  let morphed = 0;
  [...parts].sort((a, b) => a.cx - b.cx).forEach((part, i) => (part.col = Math.floor(i / (ROWS * 2))));
  for (let col = 0; col < COLS; col += 1) {
    parts.filter((part) => part.col === col).sort((a, b) => a.cy - b.cy).forEach((part, i) => {
      const row = Math.floor(i / 2);
      part.goal = i % 2
        ? [[col + 1, row], [col + 1, row + 1], [col, row + 1]]
        : [[col, row], [col + 1, row], [col, row + 1]];
    });
  }
  const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);

  const now = { open: 0, x: -0.5, y: -0.7 };
  const goal = { ...now };
  let frame = 0;

  function draw() {
    const light = [now.x, now.y, 0.75];
    const size = Math.hypot(...light);
    for (const part of parts) {
      const lit = clamp((part.n[0] * light[0] + part.n[1] * light[1] + part.n[2] * light[2]) / size);
      const [dark, bright] = tones[part.tone];
      // Al romperse, el cuerno se oscurece: así el texto que pasa por encima se lee.
      const tone = mix(mix(dark, bright, lit ** 1.6), mix(...tones.skin, lit), part.tone === "horn" ? clamp(now.open * 2) : 0);
      const m = ease(clamp(morphed * 1.5 - part.seed * 0.5));
      const color = `rgb(${mix(tone, [20, 6, 10], m)})`;
      part.node.style.fill = color;
      part.node.style.stroke = color; // tapa la rendija entre dos planos
      const points = m
        ? part.shape.map(([x, y], j) => {
            const [col, row] = part.goal[j];
            const arc = Math.sin(m * Math.PI) * 9; // de camino, se separan un poco
            return [
              x + (rect.x + (col / COLS) * rect.width - x) * m + part.dx * arc,
              y + (rect.y + (row / ROWS) * rect.height - y) * m + part.dy * arc,
            ];
          })
        : part.shape;
      if (m || part.moved) part.node.setAttribute("points", points.map((p) => p.map((v) => v.toFixed(2)).join(",")).join(" "));
      part.moved = m > 0;
      const open = now.open * (1 - m);
      const far = open * (26 + part.seed * 46);
      part.node.setAttribute(
        "transform",
        `translate(${(part.dx * far).toFixed(2)} ${(part.dy * far - open * 4).toFixed(2)}) rotate(${(open * (part.seed - 0.5) * 260).toFixed(1)} ${part.cx.toFixed(2)} ${part.cy.toFixed(2)})`,
      );
    }
  }
  function tick() {
    let moving = false;
    for (const key of ["open", "x", "y"]) {
      const step = goal[key] - now[key];
      if (Math.abs(step) > 0.002) {
        now[key] += step * (key === "open" ? 0.13 : 0.09);
        moving = true;
      } else now[key] = goal[key];
    }
    draw();
    frame = moving ? requestAnimationFrame(tick) : 0;
  }
  const wake = () => (frame ||= requestAnimationFrame(tick));

  draw();
  let tween = 0;
  // to = 1: el toro pasa a ser el rectángulo (en píxeles de pantalla); 0: vuelve.
  function morph(to, box) {
    if (box) {
      const matrix = svg.getScreenCTM().inverse();
      const [a, b] = [new DOMPoint(box.left, box.top), new DOMPoint(box.right, box.bottom)].map((p) => p.matrixTransform(matrix));
      rect = { x: a.x, y: a.y, width: b.x - a.x, height: b.y - a.y };
    }
    cancelAnimationFrame(tween);
    return new Promise((done) => {
      const from = morphed;
      const start = performance.now();
      const step = (time) => {
        const t = calm() ? 1 : clamp((time - start) / 900);
        morphed = from + (to - from) * t;
        draw();
        if (t < 1) tween = requestAnimationFrame(step);
        else done();
      };
      tween = requestAnimationFrame(step);
    });
  }
  return {
    morph,
    contrast(on) { tones = on ? CONTRAST : negative ? NEGATIVE : TONES; draw(); },
    light(x, y) { goal.x = x; goal.y = y; wake(); },
    open(amount) { if (calm() || goal.open === amount) return; goal.open = amount; wake(); },
    stop() { cancelAnimationFrame(frame); cancelAnimationFrame(tween); },
    jump(amount) { if (!calm()) { now.open = goal.open = amount; draw(); } },
  };
}
