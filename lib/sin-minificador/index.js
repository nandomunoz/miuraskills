// vite-ssg solo carga el minificador con ssgOptions.formatting: "minify", que aquí no se usa.
// Cuando vite-ssg deje de depender de él, sobran esta carpeta y "overrides" en package.json.
export function minify() {
  throw new Error("html-minifier-terser no está instalado: mira lib/sin-minificador");
}
