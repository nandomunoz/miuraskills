// Hace los vídeos, les pone su voz y deja en skills/<skill>/ lo que usa la web:
// example.mp4, .vtt y .jpg en español, y example-en y example-ar en los otros idiomas.
//   node videos/montar.mjs [skill ...]
// Antes: node videos/idiomas.mjs y python videos/voces.py. Si ya hay un vídeo más nuevo que su index.html, no lo repite.
import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const skills = join(root, "../skills");
const render = join(skills, "video/scripts/render.mjs");
const run = (command, args) => {
  if (spawnSync(command, args, { stdio: "inherit" }).status !== 0) throw new Error(`${command} ha fallado`);
};
const time = (path) => (existsSync(path) ? statSync(path).mtimeMs : 0);
const all = readdirSync(root).filter((name) => existsSync(join(root, name, "voz.json")));

for (const name of process.argv.length > 2 ? process.argv.slice(2) : all) {
  const out = join(root, name, "salida");
  for (const lang of ["es", "en", "ar"]) {
    const folder = join(out, `${name}-${lang}`);
    const page = join(folder, "index.html");
    if (lang === "es") {
      const source = name === "video" ? join(skills, "video/ejemplo/index.html") : join(root, name, "index.html");
      if (time(source) > time(page)) {
        mkdirSync(folder, { recursive: true });
        copyFileSync(source, page);
      }
    }
    const master = join(folder, "salida", `${name}-${lang}`);
    if (time(`${master}.mp4`) < time(page)) run(process.execPath, [render, folder, "--formatos", "mp4"]);
    const target = join(skills, name, lang === "es" ? "example" : `example-${lang}`);
    // H.264 y AAC en 720p: se ve en cualquier navegador y pesa poco.
    run("ffmpeg", ["-v", "error", "-y", "-i", `${master}.mp4`, "-i", join(out, `voz-${lang}.wav`), "-map", "0:v", "-map", "1:a",
      "-vf", "scale=1280:720:flags=lanczos", "-c:v", "libx264", "-preset", "veryslow", "-crf", "25", "-pix_fmt", "yuv420p", "-profile:v", "high",
      "-c:a", "aac", "-b:a", "96k", "-ac", "1", "-movflags", "+faststart", "-map_metadata", "-1", "-metadata:s:a:0", `language=${{ es: "spa", en: "eng", ar: "ara" }[lang]}`, `${target}.mp4`]);
    run("ffmpeg", ["-v", "error", "-y", "-ss", "3.4", "-i", `${master}.mp4`, "-frames:v", "1", "-vf", "scale=1280:720", "-q:v", "4", "-update", "1", `${target}.jpg`]);
    copyFileSync(join(out, `voz-${lang}.vtt`), `${target}.vtt`);
    console.log(`${name} ${lang}: ${(statSync(`${target}.mp4`).size / 1e6).toFixed(2)} MB`);
  }
}
