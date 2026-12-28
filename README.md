# miuraskills

Repositorio de skills para agentes de IA. Cada skill tiene su página con un prompt para copiar: lo pegas en tu LLM y él la instala. Hecho con Vue y [LUZ](https://luzds.com/).

## Idioma

- La web está en español y en inglés. El español es el de partida (`/illo/`) y el inglés va en `/en/illo/`. Los textos de la página están en `src/i18n.js`.
- `title`, `summary`, `tags` y `example-alt` se escriben en español. Para el inglés están `title-en`, `summary-en` y `example-alt-en`; las etiquetas se traducen en `src/i18n.js`.
- Las instrucciones de cada skill (`description` y el cuerpo de `SKILL.md`) se escriben en inglés.
- Cada skill pide al agente que responda en español, salvo que la persona pida otro idioma.

## Añadir una skill

1. Copia `skills/_template/` en `skills/<nombre>/`. El nombre de la carpeta es la dirección de su página: `/miuraskills/<nombre>/`.
2. Rellena `SKILL.md` y añade los demás archivos que necesite.
3. Haz push a `main`. La página, el prompt, el buscador y el sitemap salen de la carpeta.

| Campo | Dónde | Para qué sirve |
| --- | --- | --- |
| `name` | raíz, obligatorio | Igual que la carpeta: minúsculas y guiones |
| `description` | raíz, obligatorio | Dice al agente qué hace la skill y cuándo usarla |
| `license` | raíz | `MIT`, y lo que lleve otra licencia |
| `title` | `metadata` | Un nombre para la ficha del catálogo. El titular de la página es siempre el comando, `/nombre` |
| `summary` | `metadata` | La descripción corta de la página. Si falta, `description` |
| `title-en`, `summary-en`, `example-alt-en` | `metadata` | Lo mismo para la página en inglés. Si falta `summary-en`, sale `description` |
| `tags` | `metadata` | Etiquetas separadas por comas |
| `date` | `metadata` | `AAAA-MM-DD`. Las más nuevas van primero, detrás de la destacada |
| `featured` | `metadata` | `"true"` la pone en la portada y la primera del catálogo. Si no hay ninguna, sale la más nueva |
| `example` | `metadata` | Una imagen (webp, png, jpg, gif, avif, svg) o un vídeo (mp4, webm) de la carpeta, mejor en 16:9 |
| `example-alt` | `metadata` | Qué se ve en el ejemplo. Obligatorio con `example` |

Se publica todo lo que hay en la carpeta, menos los archivos ocultos y `node_modules`. Las carpetas que empiezan por `_` no se publican. El ejemplo no forma parte de lo que se instala.

## Comandos

```sh
npm install
npm run dev      # http://localhost:5173/miuraskills/
npm test
npm run build    # escribe en dist/
npm run preview
```

El tema de color está en `src/css/theme-miura.css`, sobre las variables de LUZ, y el toro de triángulos en `src/facets.js`.

La dirección del sitio está en `site.config.js`. Mientras el repositorio sea privado no se publica nada. Para publicarlo, hazlo público y elige **GitHub Actions** como origen en los ajustes de Pages del repositorio.

## Licencia

[MIT](LICENSE), para la web y las skills. Cada skill lleva su `LICENSE` en la carpeta, porque se instala sola. Si usas algo de otros:

- Copia su aviso de licencia en ese `LICENSE`, también si solo te has basado en su skill.
- No incluyas nada con licencia no comercial, sin licencia o que no deje claro si se puede redistribuir.

Las licencias de lo que lleva la web compilada se publican en `/licencias.txt` (`lib/licences.js`): si añades una dependencia, ponla ahí
