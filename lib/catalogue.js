// skills/index.json: the whole catalogue in one file, for the /miura skill. It is made from
// the folders, so a new skill is in it without doing anything else.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { site } from "../site.config.js";
import { urlIn } from "../src/seo.js";

export const catalogue = (root, skills) => JSON.stringify({
  name: site.name,
  skills: skills.map(({ name, summary, en, tags, date, tech, files }) => ({
    name, summary, summaryEn: en.summary, use: tech.use, tags, date, page: urlIn(site.langs[0], name),
    needs: (tech.dependencies ?? []).map((one) => ({ name: one.name, optional: one.optional, note: one.note })),
    files: files.map((path) => ({ path, sha256: createHash("sha256").update(readFileSync(join(root, name, path))).digest("hex") })),
  })),
}, null, 2);
