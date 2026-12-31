# Vídeos de ejemplo

Los vídeos que se ven en la página de cada skill, en español, inglés y árabe. Se hacen con la skill `/video` y todo se genera en local. No forman parte de lo que se instala.

| Archivo | Qué es |
| --- | --- |
| `<skill>/index.html` | El vídeo en español. El de `/video` está en `skills/video/ejemplo/` |
| `<skill>/textos.json` | Lo que se lee en pantalla: `[español, inglés, árabe]`. En `ar`, los cambios de posición para leer de derecha a izquierda |
| `<skill>/voz.json` | Lo que se oye: `[escena, segundo dentro de la escena, frase]` |
| `portada/` | El vídeo de la portada del sitio, en horizontal y en vertical. Sale en `public/portada/` |
| `<skill>/salida/` | Lo generado. No se guarda en git |

## Hacerlos de nuevo

Hacen falta Node, Chrome, FFmpeg y, para las voces, Python y una GPU de unos 6 GB (lo que hay que instalar está en `voces.py`). Las de `/voz`, `/pr`, `/miura` y la portada se hacen sin GPU, con la propia skill `/voz` y [uv](https://docs.astral.sh/uv/).

```sh
node videos/idiomas.mjs                      # traduce los textos y prepara una carpeta por idioma
python videos/voces.py <carpeta es-es>       # genera las voces y los subtítulos que falten
uv run --no-project --python 3.12 --with numpy --with soundfile videos/voces_cpu.py voz pr miura portada   # los de estos cuatro, antes de idiomas.mjs
node videos/montar.mjs [illo 16-61 video]    # hace los vídeos, les pone la voz y los deja en skills/<skill>/
```

Whisper comprueba que cada frase se entiende, pero no si suena bien: escúchalas. Para repetir una, borra su archivo de `salida/frases/` o cambia el texto.

## Voces

Todas son sintéticas. Las de `/illo`, `/video` y `/16-61` las genera [Chatterbox Multilingual](https://github.com/resemble-ai/chatterbox), de Resemble AI (MIT). El audio lleva una marca de agua inaudible que lo identifica como sintético.

| Idioma | Voz | Licencia |
| --- | --- | --- |
| Español | `voces/es.flac`: no es de nadie, se creó a partir de una descripción | Propia |
| Inglés | La que trae el modelo | MIT |
| Árabe | `voces/ar.ogg`: un fragmento de [ClArTTS](https://huggingface.co/datasets/MBZUAI/ClArTTS) (MBZUAI) | CC BY 4.0: hay que citarlo, y se cita en `/licencias.txt` |

En los vídeos de `/voz`, `/pr`, `/miura` y la portada son voces de serie de [Supertonic 3](https://huggingface.co/Supertone/supertonic-3) (OpenRAIL-M, que pide decir que el audio es generado) y, en las muestras en inglés, de [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M) (Apache-2.0).
