# miuraskills

Repositorio de skills para agentes de IA. Cada skill tiene su página con un prompt para copiar: lo pegas en tu LLM y él la instala. Hecho con Vue y [LUZ](https://luzds.com/).

## Idioma

- La web está en español, inglés y árabe. El español es el de partida (`/illo/`); los otros van en `/en/illo/` y `/ar/illo/`, y el árabe se muestra de derecha a izquierda. La lista de idiomas está en `site.config.js`. Los textos de la página están en `src/i18n.js`.
- `title`, `summary`, `tags` y `example-alt` se escriben en español. Para los otros idiomas llevan `-en` y `-ar` detrás (`summary-en`, `summary-ar`); las etiquetas se traducen en `src/i18n.js`.
- Las instrucciones de cada skill (`description` y el cuerpo de `SKILL.md`) se escriben en inglés.
- Cada skill pide al agente que responda en español, salvo que la persona pida otro idioma.

## Añadir una skill

1. Copia `skills/_template/` en `skills/<nombre>/`. El nombre de la carpeta es la dirección de su página: `/miuraskills/<nombre>/`.
2. Rellena `SKILL.md` y añade los demás archivos que necesite.
3. Rellena `tech.yaml`: es lo que se abre en «Más info», al final de la descripción. Lleva qué es la skill, en una línea, y cómo se usa (`use`), las licencias de lo que uses de otros (`licences`) y lo que hay que tener instalado (`dependencies`). Cada elemento necesita `name` y `licence`, y puede llevar `url`, `note` y `optional: true`; los textos se traducen con `-en` y `-ar`. Si una lista está vacía, deja `[]`.
4. Haz push a `main`. La página, el prompt, el buscador y el sitemap salen de la carpeta.

| Campo | Dónde | Para qué sirve |
| --- | --- | --- |
| `name` | raíz, obligatorio | Igual que la carpeta: minúsculas y guiones |
| `description` | raíz, obligatorio | Dice al agente qué hace la skill y cuándo usarla |
| `license` | raíz | `MIT`, y lo que lleve otra licencia |
| `collection` | `metadata`, obligatorio | `miuraskills`. Debajo del titular va también la frase «Part of miuraskills», como en la plantilla |
| `vendor` | `metadata` | Solo si la skill es de otros: su nombre. Sustituye a `collection` y a la frase |
| `title` | `metadata` | Un nombre para la ficha del catálogo. El titular de la página es siempre el comando, `/nombre` |
| `summary` | `metadata` | La descripción corta de la página. Si falta, `description` |
| `headline` | `metadata`, obligatorio | Qué consigue la skill, en pocas palabras. Va detrás del comando en el título que sale en los buscadores. Se traduce con `-en` y `-ar` |
| `summary-en`, `summary-ar`, `example-alt-en`, `example-alt-ar` | `metadata`, obligatorios | Lo mismo para las páginas en inglés y en árabe. `title` también se puede traducir así |
| `tags` | `metadata` | Etiquetas separadas por comas |
| `date` | `metadata` | `AAAA-MM-DD`. Las más nuevas van primero, detrás de la destacada |
| `featured` | `metadata` | `"true"` la pone al principio del catálogo. Si hay varias, o ninguna, va antes la más nueva |
| `example` | `metadata` | Una imagen (webp, png, jpg, gif, avif, svg) o un vídeo (mp4, webm) de la carpeta, mejor en 16:9 |
| `example-alt` | `metadata` | Qué se ve en el ejemplo. Obligatorio con `example` |

Junto a un vídeo `example.mp4` puede haber `example.vtt` (subtítulos) y `example.jpg` (portada), y una versión por idioma: `example-en.mp4`, `example-ar.vtt`… Cómo se hacen los de aquí está en [videos/README.md](videos/README.md).

Se publica todo lo que hay en la carpeta, menos los archivos ocultos y `node_modules`. Las carpetas que empiezan por `_` no se publican. El ejemplo, sus versiones y `tech.yaml` no forman parte de lo que se instala.

## Comandos

```sh
npm install
npm run dev      # http://localhost:5173/miuraskills/
npm test
npm run build    # escribe en dist/
npm run preview
npm run cards    # las imágenes que salen al compartir cada página; antes y después, npm run build
```

## Buscadores e IA

Cada página lleva su título, su descripción, sus enlaces entre idiomas y datos estructurados de schema.org (`src/seo.js`). Al compilar salen también `sitemap.xml`, `llms.txt`, `llms-full.txt` y una copia en Markdown de cada página (`lib/texts.js`), y `skills/index.json`, el catálogo que lee `/miura`: una skill nueva aparece ahí sin hacer nada más (`lib/catalogue.js`). Repite las imágenes para compartir con `npm run cards` al añadir una skill o cambiar su descripción.

El `robots.txt` que cuenta es el de la raíz de nandomunoz.com, que está en otro repositorio: añade ahí `Sitemap: https://nandomunoz.com/miuraskills/sitemap.xml`.

## Seguridad antes de publicar

Las skills son texto que una IA obedece, así que todo lo que va a `main` pasa por `skills/pr/scripts/revisa.mjs`, que busca inyección de instrucciones: caracteres invisibles, órdenes para una IA, texto escondido y comandos que descargan y ejecutan algo o mandan secretos fuera. Se aplica tres veces:

- **En cada pull request a `main`** (`.github/workflows/seguridad.yml`), con la versión de la comprobación que ya está en `main`: un pull request no puede cambiar la suya. Para que no se pueda fusionar sin ella, marca `prompt-injection` como obligatoria en Settings → Rules.
- **Antes de publicar** (`deploy.yml`), sobre todo el repositorio. Si encuentra algo, no se publica.
- **Al fusionar con `/pr`**, donde además el agente lee los cambios.

En tu ordenador: `node skills/pr/scripts/revisa.mjs --base origin/main`, o `--todo` para el repositorio entero. Si un hallazgo es inofensivo, añade su huella a `.github/revisado.json` con el motivo; en un pull request cuenta la lista de `main`, así que esa aprobación va antes y aparte. Reconoce trucos conocidos: no sustituye a leer los cambios.

## Diseño y dirección

El tema de color está en `src/css/theme-miura.css`, sobre las variables de LUZ, y el toro de triángulos en `src/facets.js`.

La dirección del sitio está en `site.config.js`. Mientras el repositorio sea privado no se publica nada. Para publicarlo:

1. Haz público el repositorio.
2. En Settings → Pages, elige **GitHub Actions** como origen.
3. En Actions, lanza a mano «Deploy to GitHub Pages» (hacerlo público no lo lanza solo). Desde ahí, cada push a `main` publica.

## Licencia

[MIT](LICENSE), para la web y las skills. Cada skill lleva su `LICENSE` en la carpeta, porque se instala sola. Si usas algo de otros:

- Copia su aviso de licencia en ese `LICENSE`, también si solo te has basado en su skill.
- No incluyas nada con licencia no comercial, sin licencia o que no deje claro si se puede redistribuir.

Las licencias de lo que lleva la web compilada se publican en `/licencias.txt` (`lib/licences.js`): si añades una dependencia, ponla ahí. Las voces de los vídeos también se citan en ese archivo
