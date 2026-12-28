# Video from a guion.json

The catalogue route. You write a `guion.json` and touch no HTML. The script checks that texts fit, times each shot by the words to read and picks the transitions.

## Steps

1. In the folder of the video, save `fuente.md` (what the video relies on, with where it comes from) and `guion.json`. Do not run `nuevo.mjs` on this route.
2. `node S/scripts/guion.mjs <folder>`. It writes `index.html`. If it fails, fix what each line says.
3. `node S/scripts/render.mjs <folder> --revisar`, then `--hoja`. Open the sheets and look.
4. Go through the checklist of `direccion.md`.
5. `node S/scripts/render.mjs <folder>`.

## Shape

```json
{
  "etiqueta": "Seguridad en dos minutos",
  "duracion": [30, 60],
  "planos": [
    { "tipo": "titulo", "titular": "Una clave larga gana", "resalta": "larga", "frase": "Por qué cuatro palabras protegen mejor que ocho símbolos." },
    { "tipo": "cadena", "titular": "Cómo crear una buena", "pasos": ["Elige cuatro palabras", "Sin relación", "Únelas"] },
    { "tipo": "lados", "titular": "Corta o larga",
      "izq": { "titulo": "Corta y rara", "items": ["Cuesta recordarla", "Se repite"], "veredicto": "Débil" },
      "der": { "titulo": "Larga y simple", "items": ["Se recuerda", "Cuesta adivinarla"], "veredicto": "Fuerte" } },
    { "tipo": "cierre", "frases": ["Larga.", "Distinta en cada sitio.", "En un gestor."], "resalta": "Larga" }
  ]
}
```

- 4 to 9 shots. The first is `titulo` and the last `cierre`. Do not use the same type twice in a row.
- `etiqueta`: small line above the title, and title of the page. Required.
- Optional: `duracion` [min, max] in seconds (30 to 90 by default), `idioma` (`es` by default), `marca` (a name in the corner), `logo` (an image in the folder), and `colores` with `oscuro`, `claro`, `marca` and `marca-fuerte` as `#rrggbb`.

## Facts

- Numbers, identifiers and «quotes» must appear in `fuente.md`: the script checks it. If it complains, the fact is missing from the source or badly copied. Correct the video, or add the fact with its origin. Never add it only to make the check pass.
- Each line of code or terminal must be in `fuente.md` or in a `.txt` of the folder, letter by letter. Terminal output comes from a real run, without user names or paths of the user's computer.
- If the source says something is uncertain, the video does not present it as certain.
- `--sin-fuentes` skips this check. Only for tests.

## What the catalogue draws by itself

- `lados`: the right side is the good one. The bad goes on the left.
- `filas`: `destaca` marks a row as a warning. Only for warnings.
- `terminal`: the first line is the command (`$`, or `›` if it starts with `/`); the rest is output.
- `dialogo` and `papel` show a robot. Use them when the subject has an AI or a machine that speaks.

## Voice

Each shot can have a `voz` field: one or two sentences (220 characters at most) that explain what is seen without reading it out. All shots have it or none. Say commands the way people say them, and do not spell out paths or code.

1. `node S/scripts/voz.mjs <folder>` makes `voz.m4a` and notes in `guion.json` how long each sentence is. Do not edit `locucion`.
2. Run it again each time a sentence changes, and then `guion.mjs`. The total must still fit in `duracion`.
3. If an English word sounds wrong in Spanish, add it to `S/scripts/pronunciacion.json` the way it is said.

Ask the user before installing it: it downloads a program and a voice model. Once only (Piper is GPL-3.0; the `davefx` voice is CC0):

```sh
D=~/.local/share/miuraskills-video; mkdir -p $D/voces && python3 -m venv $D/venv && $D/venv/bin/pip install piper-tts
B=https://huggingface.co/rhasspy/piper-voices/resolve/main/es/es_ES/davefx/medium
curl -sfLo $D/voces/es_ES-davefx-medium.onnx $B/es_ES-davefx-medium.onnx
curl -sfLo $D/voces/es_ES-davefx-medium.onnx.json $B/es_ES-davefx-medium.onnx.json
```

For another language, put another Piper voice in `voces` and give its full name: `--voz en_US-lessac-medium`. Look at the licence of each voice: `sharvard` (`--voz sharvard:0` man, `sharvard:1` woman) is CC BY 3.0 and has to be credited.

A custom video has no `voz` field: record or generate the track apart and add it with `--audio`.

## Types and limits

`ch.` = characters, `w.` = words, `?` = optional.

### `titulo`
- `titular` ≤30 ch., ≤6 w.
- `resalta?` ≤30 ch., ≤6 w.
- `frase` ≤90 ch., ≤14 w.

### `dialogo`
- `persona` ≤48 ch., ≤8 w.
- `agente` ≤48 ch., ≤8 w.
- `giro` ≤64 ch., ≤10 w.
- `resalta?` ≤40 ch., ≤6 w.

### `papel`
- `titular` ≤40 ch., ≤7 w.
- `bocadillo` ≤36 ch., ≤7 w.
- `cabeza` ≤24 ch., ≤3 w.
- `lineas` list of 1 to 4: ≤30 ch., ≤5 w.
- `estado` ≤32 ch., ≤6 w.

### `viaje`
- `de` { nombre: ≤14 ch., ≤2 w.; sub: ≤18 ch., ≤2 w. }
- `a` { nombre: ≤14 ch., ≤2 w.; sub: ≤18 ch., ≤2 w. }
- `mensajes` list of 1 to 3: { titulo: ≤20 ch., ≤3 w.; texto: ≤30 ch., ≤4 w.; sentido: ida / vuelta }
- `leyendas` list of 1 to 4: ≤50 ch., ≤9 w.
- `historial?` list of 2 to 3: ≤20 ch., ≤3 w.

### `codigo`
- `antetitulo?` ≤30 ch., ≤5 w.
- `titular` ≤40 ch., ≤7 w.
- `archivo` ≤30 ch., ≤3 w.
- `lenguaje` js / sh / yaml / py / texto
- `lineas` list of 1 to 8: ≤72 ch., ≤99 w.
- `focos` list of 1 to 4: line number, from 1
- `notas?` list of 1 to 2: { titulo: ≤30 ch., ≤5 w.; texto: ≤28 ch., ≤5 w. }

### `terminal`
- `antetitulo?` ≤30 ch., ≤5 w.
- `titular` ≤40 ch., ≤7 w.
- `lineas` list of 1 to 6: ≤60 ch., ≤99 w.
- `nota?` ≤52 ch., ≤10 w.

### `filas`
- `antetitulo?` ≤30 ch., ≤5 w.
- `titular` ≤40 ch., ≤7 w.
- `filas` list of 2 to 4: [≤24 ch., ≤4 w.] + [≤46 ch., ≤8 w.]
- `destaca?` row number, from 0

### `lados`
- `antetitulo?` ≤30 ch., ≤5 w.
- `titular` ≤40 ch., ≤7 w.
- `izq` { titulo: ≤26 ch., ≤4 w.; items: list of 1 to 3: ≤26 ch., ≤4 w.; veredicto: ≤20 ch., ≤3 w. }
- `der` { titulo: ≤26 ch., ≤4 w.; items: list of 1 to 3: ≤26 ch., ≤4 w.; veredicto: ≤20 ch., ≤3 w. }

### `cadena`
- `antetitulo?` ≤30 ch., ≤5 w.
- `titular` ≤40 ch., ≤7 w.
- `pasos` list of 3 to 6: ≤22 ch., ≤3 w.
- `nota?` ≤52 ch., ≤10 w.

### `montones`
- `antetitulo?` ≤30 ch., ≤5 w.
- `titular` ≤40 ch., ≤7 w.
- `columnas` list of 3: ≤20 ch., ≤3 w.
- `piezas` list of 3 to 6: { texto: ≤40 ch., ≤6 w.; columna: column 0, 1 or 2 }

### `cierre`
- `frases` list of 3: ≤30 ch., ≤5 w.
- `resalta?` ≤30 ch., ≤5 w.
