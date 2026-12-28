export const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
export const clamp = (n, min = 0, max = 1) => Math.min(max, Math.max(min, n));

// Parte un comando largo en dos líneas parecidas, para que en el móvil siga siendo grande.
export function halve(words) {
  let best = [words.join("")];
  let width = words.join("").length > 8 ? Infinity : 0;
  for (let i = 1; i < words.length; i += 1) {
    const pair = [words.slice(0, i).join(""), words.slice(i).join("")];
    const longest = Math.max(...pair.map((line) => line.length));
    if (longest < width) [best, width] = [pair, longest];
  }
  return best;
}
