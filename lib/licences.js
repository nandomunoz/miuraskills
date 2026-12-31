// El texto de /licencias.txt: la licencia del proyecto y la de lo que la web lleva
// dentro. MIT y OFL piden que su aviso acompañe a cada copia, también a la compilada.
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";

const INCLUDED = [
  "vue", "vue-router", "@unhead/vue", "unhead", "hookable", "vite-ssg", "@luz-ds/core", "@luz-ds/tokens",
  "@fontsource-variable/hanken-grotesk", "@fontsource-variable/jetbrains-mono", "@fontsource-variable/readex-pro",
];

// CC BY pide citar de dónde sale la voz en árabe (videos/README.md).
const VOICES = `Las voces de los vídeos de ejemplo son sintéticas: las ha generado una máquina.
The voices of the example videos are synthetic: they are machine-generated.

/illo, /video, /16-61: Chatterbox Multilingual, de · by Resemble AI (MIT).
https://github.com/resemble-ai/chatterbox

/voz, /pr, /miura, portada · home: Supertonic 3, de · by Supertone (OpenRAIL-M) y · and Kokoro, de · by hexgrad (Apache-2.0).
https://huggingface.co/Supertone/supertonic-3 · https://huggingface.co/hexgrad/Kokoro-82M

La voz en árabe imita una grabación modificada de ClArTTS (MBZUAI), con licencia CC BY 4.0.
The Arabic voice imitates a modified recording from ClArTTS (MBZUAI), licensed under CC BY 4.0.
https://huggingface.co/datasets/MBZUAI/ClArTTS · https://creativecommons.org/licenses/by/4.0/`;

export function licences(root = resolve(".")) {
  const read = (dir) => {
    const file = ["LICENSE", "LICENSE.md"].map((name) => join(dir, name)).find(existsSync);
    if (!file) throw new Error(`${dir} has no licence file`);
    return readFileSync(file, "utf8").trim();
  };
  const block = (title, text) => `${"=".repeat(78)}\n${title}\n${"=".repeat(78)}\n\n${text}\n`;
  return [
    block("miuraskills: la web y las skills · the site and the skills", `${read(root)}\n\nSi una skill lleva algo de otros, lo dice en su propio archivo LICENSE.\nIf a skill includes other people's work, its own LICENSE file says so.`),
    block("Voces de los vídeos · Video voices", VOICES),
    ...INCLUDED.map((name) => {
      const dir = join(root, "node_modules", name);
      const { version, license } = JSON.parse(readFileSync(join(dir, "package.json"), "utf8"));
      return block(`${name} ${version} (${license})`, read(dir));
    }),
  ].join("\n");
}
