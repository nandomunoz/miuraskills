// Gives the app `virtual:skills` and publishes every skill folder as it is,
// next to a files.json with the list of its files.
import { readFileSync, existsSync, statSync } from "node:fs";
import { join, resolve, sep } from "node:path";
import { readSkills, fileUrl } from "./skills.js";
import { licences } from "./licences.js";
import { textFiles } from "./texts.js";
import { catalogue } from "./catalogue.js";
import { site } from "../site.config.js";

const ID = "virtual:skills";
const RESOLVED = "\0" + ID;
const TYPES = {
  md: "text/markdown; charset=utf-8", json: "application/json", svg: "image/svg+xml",
  webp: "image/webp", png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg",
  gif: "image/gif", avif: "image/avif", mp4: "video/mp4", webm: "video/webm",
};

const manifest = ({ name, files }) =>
  JSON.stringify({ name, files: files.map((path) => ({ path, url: fileUrl(name, path) })) }, null, 2);

export function skillsPlugin(root = resolve("skills")) {
  return {
    name: "miuraskills",
    resolveId: (id) => (id === ID ? RESOLVED : null),
    load(id) {
      if (id !== RESOLVED) return null;
      const skills = readSkills(root);
      return `export const skills = ${JSON.stringify(skills)};`;
    },

    generateBundle() {
      if (this.environment.name !== "client") return;
      const skills = readSkills(root);
      const emit = (fileName, source) => this.emitFile({ type: "asset", fileName, source });
      for (const skill of skills) {
        for (const path of [...skill.files, ...skill.exampleFiles]) {
          emit(`skills/${skill.name}/${path}`, readFileSync(join(root, skill.name, path)));
        }
        emit(`skills/${skill.name}/files.json`, manifest(skill));
      }
      emit("skills/index.json", catalogue(root, skills));
      for (const [path, text] of Object.entries(textFiles(skills))) emit(path, text);
      emit("licencias.txt", licences());
    },

    configureServer(server) {
      server.watcher.add(root);
      server.watcher.on("all", (_event, path) => {
        if (!path.startsWith(root + sep)) return;
        for (const environment of Object.values(server.environments)) {
          const module = environment.moduleGraph.getModuleById(RESOLVED);
          if (module) environment.moduleGraph.invalidateModule(module);
        }
        server.ws.send({ type: "full-reload" });
      });

      // En desarrollo no se guarda nada en caché: un vídeo cambia sin cambiar de dirección.
      server.middlewares.use((_req, res, next) => {
        const set = res.setHeader;
        res.setHeader = function (name, value) {
          return set.call(this, name, /^cache-control$/i.test(name) ? "no-store" : value);
        };
        const head = res.writeHead;
        res.writeHead = function (status, ...rest) {
          for (const one of rest) if (one && typeof one === "object" && !Array.isArray(one)) for (const key of Object.keys(one)) if (/^cache-control$/i.test(key)) delete one[key];
          set.call(this, "Cache-Control", "no-store");
          return head.call(this, status, ...rest);
        };
        next();
      });

      server.middlewares.use(`${site.base}licencias.txt`, (_req, res) => {
        res.setHeader("Content-Type", "text/plain; charset=utf-8");
        res.end(licences());
      });

      server.middlewares.use((req, res, next) => {
        const path = req.url.split("?")[0];
        if (!path.startsWith(site.base) || !/\.(md|txt|xml)$/.test(path)) return next();
        const text = textFiles(readSkills(root))[path.slice(site.base.length)];
        if (text === undefined) return next();
        res.setHeader("Content-Type", path.endsWith(".xml") ? "application/xml" : "text/plain; charset=utf-8");
        res.end(text);
      });

      // In development, serve the same URLs the build publishes.
      server.middlewares.use(`${site.base}skills`, (req, res, next) => {
        const path = decodeURIComponent(req.url.split("?")[0]).slice(1);
        if (path === "index.json") {
          res.setHeader("Content-Type", TYPES.json);
          return res.end(catalogue(root, readSkills(root)));
        }
        const target = resolve(root, path);
        if (!target.startsWith(root + sep)) return next();
        if (path.endsWith("/files.json")) {
          const skill = readSkills(root).find(({ name }) => path === `${name}/files.json`);
          if (!skill) return next();
          res.setHeader("Content-Type", TYPES.json);
          return res.end(manifest(skill));
        }
        if (!existsSync(target) || !statSync(target).isFile()) return next();
        res.setHeader("Content-Type", TYPES[target.split(".").pop().toLowerCase()] ?? "application/octet-stream");
        // Browsers ask for a part of a video to jump to a moment of it.
        const body = readFileSync(target);
        const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range ?? "");
        res.setHeader("Accept-Ranges", "bytes");
        if (!range || Number(range[1]) >= body.length) return res.end(body);
        const from = Number(range[1]);
        const to = Math.min(range[2] ? Number(range[2]) : Infinity, body.length - 1);
        res.statusCode = 206;
        res.setHeader("Content-Range", `bytes ${from}-${to}/${body.length}`);
        res.end(body.subarray(from, to + 1));
      });
    },
  };
}
