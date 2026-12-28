# miuraskills

Repositorio de skills para agentes de IA. Cada skill tiene su página con un prompt para copiar: lo pegas en tu LLM y él la instala. Hecho con Vue y [LUZ](https://luzds.com/).

## Idioma

- La web está solo en español: `title`, `summary`, `tags` y `example-alt` también.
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
| `title` | `metadata` | El título de la página. Si falta, el nombre con mayúsculas |
| `summary` | `metadata` | La descripción corta de la página. Si falta, `description` |
| `tags` | `metadata` | Etiquetas separadas por comas |
| `date` | `metadata` | `AAAA-MM-DD`. Las más nuevas van primero |
| `featured` | `metadata` | `"true"` la pone en la portada. Si no hay ninguna, sale la más nueva |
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

La dirección del sitio está en `site.config.js`. Mientras el repositorio sea privado no se publica nada. Para publicarlo, hazlo público y elige **GitHub Actions** como origen en los ajustes de Pages del repositorio.

## Licencia

MIT
