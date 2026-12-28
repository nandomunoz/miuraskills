// Las imágenes que salen al compartir cada página: una foto de su portada, a 1200×630,
// en public/cards/<idioma>/. Hazlas de nuevo al añadir una skill o cambiar su texto:
//   npm run build && npm run cards && npm run build
// Necesita Chrome o Chromium (o su ruta en CHROME).
import { spawn, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { preview } from "vite";
import { readSkills } from "../lib/skills.js";
import { site } from "../site.config.js";
import { pathTo } from "../src/i18n.js";

const chrome = [process.env.CHROME, "google-chrome", "chromium", "chromium-browser"]
  .find((name) => name && spawnSync(name, ["--version"]).status === 0);
if (!chrome) throw new Error("Chrome or Chromium is needed: put its path in CHROME");

const server = await preview({ preview: { port: 4199 } });
const profile = mkdtempSync(join(tmpdir(), "cards-"));
const browser = spawn(chrome, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "about:blank"]);
const port = await new Promise((done) => {
  let text = "";
  browser.stderr.on("data", (data) => {
    text += data;
    const match = /127\.0\.0\.1:(\d+)/.exec(text);
    if (match) done(match[1]);
  });
});
const tab = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(({ type }) => type === "page");
const socket = new WebSocket(tab.webSocketDebuggerUrl);
await new Promise((done) => (socket.onopen = done));
const waiting = new Map();
socket.onmessage = ({ data }) => {
  const { id, result } = JSON.parse(data);
  waiting.get(id)?.(result);
};
const send = (method, params = {}) => new Promise((done) => {
  const id = waiting.size + 1;
  waiting.set(id, done);
  socket.send(JSON.stringify({ id, method, params }));
});
const wait = (ms) => new Promise((done) => setTimeout(done, ms));

// Fuera lo que en una imagen no se puede pulsar.
const CSS = "header > :not(.brand), .play, .actions, .tech-link { display: none !important } ::-webkit-scrollbar { display: none } .hero { min-block-size: 630px !important }";
await send("Emulation.setDeviceMetricsOverride", { width: 1200, height: 630, deviceScaleFactor: 1, mobile: false });
await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
for (const lang of site.langs) {
  mkdirSync(resolve("public/cards", lang), { recursive: true });
  for (const name of ["", ...readSkills(resolve("skills")).map((skill) => skill.name)]) {
    await send("Page.navigate", { url: `http://localhost:4199${site.base}${pathTo(lang, name).slice(1)}` });
    await wait(1500);
    await send("Runtime.evaluate", { expression: `document.head.append(Object.assign(document.createElement("style"), { textContent: ${JSON.stringify(CSS)} })); document.fonts.ready`, awaitPromise: true });
    await wait(400);
    const { data } = await send("Page.captureScreenshot", { format: "jpeg", quality: 86 });
    writeFileSync(resolve("public/cards", lang, `${name || "home"}.jpg`), Buffer.from(data, "base64"));
  }
}
socket.close();
const closed = new Promise((done) => browser.on("exit", done));
browser.kill();
await closed;
await wait(500); // Chrome aún escribe en su perfil al cerrarse
rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 });
await server.close();
process.exit(0);
