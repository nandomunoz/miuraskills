# /video: crea vídeos explicativos con tu agente de IA

Convierte una idea, un texto o una web en un vídeo animado de menos de minuto y medio que explica una sola cosa.

## Cómo se usa

/video crea un vídeo animado corto que explica una sola cosa. Escribe /video y el tema, por ejemplo «/video por qué flota un barco de acero». También puedes darle un texto, un archivo o una dirección web. Al terminar te dice dónde está el vídeo.

## Vídeo de ejemplo

[Un vídeo pregunta por qué flota un barco de acero. Un tornillo se hunde y un barco no; el barco aparta agua y esa agua lo empuja hacia arriba. Un kilo de acero en forma de bola se hunde y en forma de cuenco flota.](https://nandomunoz.com/miuraskills/skills/video/example.mp4)

¿Por qué flota un barco de acero, si un tornillo se hunde? Los dos son de acero. El tornillo se va al fondo. El barco, no. El barco aparta agua para hacerse sitio. Esa agua lo empuja hacia arriba. Y baja hasta que las dos fuerzas se igualan. Un kilo de acero en forma de bola aparta muy poca agua, y se hunde. Con forma de cuenco aparta un litro, y flota. Si pesa más que el agua que puede apartar, se hunde. Si le basta con apartar tanta agua como pesa, flota. No mires solo cuánto pesa. Mira cuánta agua aparta.

## Prompt para instalarla

````text
Instálame la skill "video".

1. Crea una carpeta llamada video dentro de tu carpeta de skills. En Claude Code es ~/.claude/skills/video/; en otro agente, usa la equivalente. Si ya existe, pregúntame antes de reemplazarla.
2. Lee https://nandomunoz.com/miuraskills/skills/video/files.json y descarga en esa carpeta los 29 archivos de la lista, cada uno en su "path".
   Guárdalos tal cual (con curl, por ejemplo): no los resumas, traduzcas ni reescribas.
3. Lee SKILL.md y dime en una o dos frases, en español, qué hace la skill y cómo se usa.
````

## Licencias

- [Esta skill](https://github.com/nandomunoz/miuraskills/blob/main/skills/video/LICENSE): MIT. Forma parte de miuraskills.
- [Inter, Bricolage Grotesque y JetBrains Mono](https://openfontlicense.org/): OFL-1.1. Las fuentes de los vídeos. Van incluidas en la carpeta.

## Dependencias

- [Node.js 22 o posterior](https://nodejs.org/): MIT
- [Chrome o Chromium](https://www.chromium.org/): Propia (Chrome) o BSD-3-Clause (Chromium)
- [FFmpeg](https://ffmpeg.org/): LGPL o GPL, según la versión que instales
- [GSAP 3.15.1](https://gsap.com/standard-license): Propia, gratuita. Se descarga sola de npm la primera vez.
- [Piper, con Python 3](https://github.com/OHF-Voice/piper1-gpl) (opcional): GPL-3.0. Solo si quieres voz. El agente te pregunta antes de instalarlo.

miuraskills: https://nandomunoz.com/miuraskills/
