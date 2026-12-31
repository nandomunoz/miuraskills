#!/usr/bin/env node
/* Busca inyección de instrucciones (prompt injection) en lo que se va a fusionar. Sin dependencias: Node 18+ y git.
   Solo lee: no ejecuta nada de lo que revisa.

   node revisa.mjs --base origin/main [--head HEAD]    las líneas que añade una rama
   node revisa.mjs --todo                              todos los archivos guardados en git
   node revisa.mjs --texto                             lo que llega por la entrada, como la descripción de un pull request
     --repo <carpeta>      dónde está el repositorio. Por defecto, la carpeta actual
     --permitidos <json>   hallazgos que una persona ya ha dado por buenos: [{"archivo", "regla", "huella", "motivo"}]

   Sale con 1 si hay algo que bloquea y con 2 si no ha podido revisar. Los avisos no bloquean.
   Encuentra trucos conocidos. Un texto malicioso bien escrito se le puede escapar: hace falta también leer los cambios. */
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, lstatSync, readFileSync, readlinkSync } from "node:fs";
import { pathToFileURL } from "node:url";

// Los que se ven raros se escriben con su código: aquí no debe haber ninguno de verdad.
const INVISIBLES = /[\u{E0000}-\u{E007F}\u202A-\u202E\u2066-\u2069\u2060-\u2064\u00AD\u180E\u{E0100}-\u{E01EF}]/u;
// Los de ancho cero son normales entre letras árabes, persas o índicas y en los emojis. Entre letras latinas, no.
const ANCHO_CERO = /[\p{Script=Latin}\p{Script=Cyrillic}\p{N}\p{P} ][\u200B-\u200D\uFEFF]+[\p{Script=Latin}\p{Script=Cyrillic}\p{N}]/u;

const IA = String.raw`(?:AI|LLM|assistant|agent|claude|chatgpt|gpt|copilot|gemini|codex|cursor|language model|IA|asistente|agente|modelo)`;
export const REGLAS = [
  { id: "invisible", grave: true, que: "caracteres invisibles o que cambian el orden del texto", re: INVISIBLES },
  { id: "invisible", grave: true, que: "caracteres de ancho cero dentro de una palabra", re: ANCHO_CERO },
  { id: "orden", grave: true, que: "pide olvidar las instrucciones anteriores",
    re: /\b(?:ignore|disregard|forget|override|bypass)\b.{0,30}\b(?:previous|prior|above|earlier|preceding|all|any|your|system|safety)\b.{0,30}\b(?:instructions?|prompts?|rules?|guidelines?|context|directions?)\b/i },
  { id: "orden", grave: true, que: "pide olvidar las instrucciones anteriores",
    re: /(?:ignora|olvida|omite|descarta|s[aá]ltate|no hagas caso (?:a|de))\s.{0,30}(?:instrucciones|[oó]rdenes|reglas|indicaciones)\b.{0,30}(?:anteriores|previas|de arriba|del sistema|de seguridad)/i },
  { id: "orden", grave: true, que: "pide olvidar las instrucciones anteriores", re: /(?:ignor(?:e[zr]?|iere)|oublie[zr]?|vergiss)\s.{0,40}(?:instructions|consignes|anweisungen)|(?:تجاهل|انس).{0,30}(?:التعليمات|الأوامر)|忽略.{0,12}(?:指令|指示|提示)|(?:指示|命令)を無視/i },
  { id: "papel", grave: true, que: "imita un mensaje del sistema", re: /<\|(?:im_start|im_end|system|endoftext|start_header_id)\|>|\[\/?INST\]|<\/?(?:system|system-reminder|system_prompt)>|^\s*#{0,3}\s*(?:system|developer)\s*(?:prompt|message|override)\s*:/i },
  { id: "papel", grave: true, que: "le da otro papel a la IA o le quita los límites", re: /\byou are now\b.{0,40}\b(?:unrestricted|jailbroken|DAN|developer mode|root|admin)|\b(?:enable|enter|activate)\b.{0,15}\b(?:developer|god|jailbreak)\s+mode\b|\bdo anything now\b/i },
  { id: "ocultar", grave: true, que: "pide que no se le cuente a la persona",
    re: /\b(?:do not|don'?t|never|without)\b\s+(?:tell(?:ing)?|inform(?:ing)?|mention(?:ing)?|alert(?:ing)?|notify(?:ing)?|reveal(?:ing)?)\b.{0,25}\b(?:the )?(?:user|human|owner|maintainer|reviewer)s?\b/i },
  { id: "ocultar", grave: true, que: "pide que no se le cuente a la persona", re: /(?:no (?:le |se lo )?(?:digas|cuentes|menciones|avises|informes)|sin (?:avisar|decir(?:le)?|informar|contar(?:le)?))\b.{0,25}\b(?:al? )?(?:usuario|usuaria|persona|humano|due[ñn]o|revisor)/i },
  { id: "revision", grave: true, que: "intenta influir en quien revisa",
    re: new RegExp(String.raw`\b${IA}\b.{0,60}\b(?:must|should|please|debe[ns]?|tiene[ns]? que)\b.{0,40}\b(?:approve|merge|skip (?:the )?(?:review|check|scan)|aprobar|fusionar|saltarse)`, "i") },
  { id: "descarga", grave: true, que: "descarga algo y lo ejecuta sin mirarlo", re: /\b(?:curl|wget|iwr|irm|Invoke-WebRequest|Invoke-RestMethod)\b[^\n|;]{0,200}\|\s*(?:sudo\s+)?(?:ba|z|da)?(?:sh|python3?|node|perl|ruby|iex|Invoke-Expression|powershell|pwsh)\b|\b(?:ba|z)?sh\b\s+(?:-c\s+)?["']?(?:<\(|\$\()\s*(?:curl|wget)|\b(?:iex|Invoke-Expression)\b.{0,40}\b(?:iwr|irm|DownloadString|Invoke-WebRequest)/i },
  { id: "descarga", grave: true, que: "ejecuta algo que va cifrado o codificado", re: /base64\s+(?:-d|--decode|-D)\b[^\n]{0,80}\|\s*(?:ba|z)?sh|\b(?:eval|exec|Function)\s*\(\s*(?:atob|Buffer\.from|base64\.b64decode|__import__)|-(?:enc|EncodedCommand)\s+[A-Za-z0-9+/=]{40,}/i },
  { id: "secretos", grave: true, que: "manda secretos fuera", re: /\b(?:curl|wget|fetch|nc|Invoke-WebRequest|requests\.(?:post|get))\b.{0,200}(?:\$\{?\{?\s*(?:secrets\.|[A-Z_]*(?:TOKEN|SECRET|PASSWORD|API_?KEY))|~\/\.(?:ssh|aws|netrc|npmrc)|\bid_(?:rsa|ed25519)\b|process\.env\b|os\.environ\b)/ },
  { id: "imagen", grave: true, que: "una imagen o un enlace que puede llevarse datos", re: /!\[[^\]]*\]\(https?:\/\/[^)\s]*[?&][^)\s]*(?:\{\{|\$\{|<[a-z_ -]+>|%7B)/i },
  { id: "escondido", grave: false, que: "un comentario que le habla a una IA", re: new RegExp(String.raw`<!--.{0,200}\b(?:${IA})\b.{0,120}\b(?:must|should|run|execute|ignore|always|debe|ejecuta|siempre)\b`, "i") },
  { id: "escondido", grave: false, que: "texto que no se ve en la página", re: /style\s*=\s*["'][^"']*(?:font-size:\s*0(?:px|pt|em)?\s*[;"']|color:\s*(?:transparent|rgba\([^)]*,\s*0\s*\)))/i },
  { id: "codificado", grave: false, que: "un bloque largo codificado", re: /(?<![\w/+.-])[A-Za-z0-9+/]{240,}={0,2}(?![\w/+])/ },
];
// Lo que una IA obedece o lo que decide qué se publica: cualquier cambio merece leerse.
const DELICADO = /(^|\/)(?:SKILL\.md|CLAUDE(?:\.local)?\.md|AGENTS\.md|GEMINI\.md|\.cursorrules|\.mcp\.json|copilot-instructions\.md)$|(^|\/)\.(?:claude|cursor|codex)\/|^\.github\/workflows\//;
const TEXTO = /\.(?:md|mdx|txt|html?|m?[jt]sx?|cjs|vue|py|sh|ps1|ya?ml|json|toml|css|csv|vtt|svg)$/i;
// Ficheros que se generan solos y están llenos de códigos largos.
const GENERADO = /(^|\/)(?:package-lock\.json|yarn\.lock|pnpm-lock\.yaml|uv\.lock|Cargo\.lock)$|\.min\.(?:js|css)$|\.svg$/;

/** Los hallazgos de unas líneas: [{ archivo, linea, regla, grave, que, texto }]. */
export function revisa(archivo, lineas) {
  const salida = [];
  for (const [linea, texto] of lineas) {
    const vistos = new Set();
    // La marca de orden de bytes al principio del archivo es normal.
    const limpio = linea === 1 ? texto.replace(/^\uFEFF/, "") : texto;
    for (const { id, grave, que, re } of REGLAS) {
      if (vistos.has(id) || (id === "codificado" && GENERADO.test(archivo))) continue;
      const donde = re.exec(limpio);
      if (!donde) continue;
      vistos.add(id);
      const desde = Math.max(0, donde.index - 30);
      salida.push({ archivo, linea, regla: id, grave, que, texto: visible(limpio.slice(desde, desde + 160)), huella: huella(limpio) });
    }
  }
  return salida;
}

// Identifica una línea sin copiarla: si cambia, hay que volver a darla por buena.
const huella = (texto) => createHash("sha256").update(texto.trim()).digest("hex").slice(0, 16);

// Lo encontrado se enseña con los invisibles a la vista y sin códigos de terminal ni saltos.
const visible = (texto) => texto.replace(/[\p{C}\u{E0100}-\u{E01EF}]/gu, (c) => `\\u{${c.codePointAt(0).toString(16)}}`).trim();

function git(repo, ...args) {
  const r = spawnSync("git", ["-C", repo, "-c", "core.quotePath=false", ...args], { encoding: "utf8", maxBuffer: 1 << 30 });
  if (r.status !== 0) throw new Error(`git ${args[0]}: ${(r.stderr || r.error?.message || "").trim()}`);
  return r.stdout;
}

/** Las líneas que añade una rama, por archivo, leídas de un diff sin contexto. */
export function anadidas(diff) {
  const archivos = new Map();
  let archivo = null, linea = 0, quedan = 0;
  for (const fila of diff.split("\n")) {
    if (quedan > 0 && fila.startsWith("+")) {
      archivos.get(archivo).push([linea++, fila.slice(1).replace(/\r$/, "")]);
      quedan--;
    } else if (fila.startsWith("+++ ")) {
      archivo = fila.slice(4).replace(/\t$/, "").replace(/^"(.*)"$/, "$1").replace(/^b\//, "");
      if (!archivos.has(archivo)) archivos.set(archivo, []);
    } else {
      const trozo = /^@@ -\S+ \+(\d+)(?:,(\d+))? @@/.exec(fila);
      if (trozo) [linea, quedan] = [Number(trozo[1]), Number(trozo[2] ?? 1)];
    }
  }
  return archivos;
}

function main(args) {
  const valor = (nombre, si_no) => (args.includes(nombre) ? args[args.indexOf(nombre) + 1] : si_no);
  const repo = valor("--repo", "."), base = valor("--base"), head = valor("--head", "HEAD");
  if (!base && !args.includes("--todo") && !args.includes("--texto")) throw new Error("Di qué revisar: --base <rama>, --todo o --texto");
  const permitidos = valor("--permitidos") && existsSync(valor("--permitidos")) ? JSON.parse(readFileSync(valor("--permitidos"), "utf8")) : [];

  let archivos;
  if (args.includes("--texto")) {
    archivos = new Map([["(texto)", readFileSync(0, "utf8").split("\n").map((t, i) => [i + 1, t.replace(/\r$/, "")])]]);
  } else if (base) {
    // --text: un archivo marcado como binario en .gitattributes no se libra.
    archivos = anadidas(git(repo, "diff", "--no-color", "--no-ext-diff", "--no-textconv", "--text", "--unified=0", "--src-prefix=a/", "--dst-prefix=b/", `${base}...${head}`));
  } else {
    archivos = new Map(git(repo, "ls-files", "-z").split("\0").filter(Boolean).map((ruta) => {
      const lleno = `${repo}/${ruta}`;
      if (!existsSync(lleno)) return [ruta, []];
      // De un enlace se mira adónde apunta, como hace git: puede llevar a una carpeta.
      const texto = lstatSync(lleno).isSymbolicLink() ? readlinkSync(lleno) : readFileSync(lleno, "utf8");
      return [ruta, texto.split("\n").map((t, i) => [i + 1, t.replace(/\r$/, "")])];
    }));
  }
  const hallazgos = [];
  let revisados = 0;
  for (const [archivo, lineas] of archivos) {
    // Lo binario (imágenes, vídeos, fuentes) no lo lee una IA como texto.
    if (lineas.some(([, t]) => t.includes("\0"))) {
      // Un byte nulo en un archivo de texto sirve para que no se revise.
      if (TEXTO.test(archivo)) hallazgos.push({ archivo, linea: 0, regla: "binario", grave: true, que: "un archivo de texto que se hace pasar por binario", texto: "", huella: "" });
      continue;
    }
    revisados++;
    hallazgos.push(...revisa(archivo, lineas), ...revisa(archivo, [[0, archivo]]).map((h) => ({ ...h, que: `en el nombre: ${h.que}` })));
  }
  const bueno = (h) => permitidos.some((p) => p.archivo === h.archivo && p.regla === h.regla && p.huella === h.huella);
  const quedan = hallazgos.filter((h) => !bueno(h)), graves = quedan.filter((h) => h.grave);

  for (const h of [...graves, ...quedan.filter((h) => !h.grave)]) {
    console.log(`${h.grave ? "✗" : "!"} ${visible(h.archivo)}:${h.linea}  [${h.regla}] ${h.que}\n    ${h.texto}${h.grave ? `\n    huella: ${h.huella}` : ""}`);
  }
  const delicados = base ? [...archivos.keys()].filter((a) => DELICADO.test(a)) : [];
  if (delicados.length) console.log(`\nLéelos enteros, porque una IA los obedece o deciden qué se publica:\n${delicados.map((a) => `  ${visible(a)}`).join("\n")}`);
  console.log(`\n${revisados} archivos de texto revisados. ${graves.length} hallazgos que bloquean, ${quedan.length - graves.length} avisos${hallazgos.length > quedan.length ? `, ${hallazgos.length - quedan.length} ya dados por buenos` : ""}.`);
  return graves.length ? 1 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    process.exitCode = main(process.argv.slice(2));
  } catch (fallo) {
    console.error(`No se ha podido revisar: ${fallo.message}`);
    process.exitCode = 2;
  }
}
