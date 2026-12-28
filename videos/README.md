# Vídeos de ejemplo

Los vídeos que se ven en la página de cada skill, en español, inglés y árabe. Se hacen con la skill `/video` y todo se genera en local. No forman parte de lo que se instala.

| Archivo | Qué es |
| --- | --- |
| `<skill>/index.html` | El vídeo en español. El de `/video` está en `skills/video/ejemplo/` |
| `<skill>/textos.json` | Lo que se lee en pantalla: `[español, inglés, árabe]`. En `ar`, los cambios de posición para leer de derecha a izquierda |
| `<skill>/voz.json` | Lo que se oye: `[escena, segundo dentro de la escena, frase]` |
| `<skill>/salida/` | Lo generado. No se guarda en git |

## Hacerlos de nuevo

Hacen falta Node, Chrome, FFmpeg y, para las voces, Python y una GPU de unos 6 GB (lo que hay que instalar está en `voces.py`).

```sh
node videos/idiomas.mjs                      # traduce los textos y prepara una carpeta por idioma
python videos/voces.py <carpeta es-es>       # genera las voces y los subtítulos que falten
node videos/montar.mjs [illo 16-61 video]    # hace los vídeos, les pone la voz y los deja en skills/<skill>/
```

Whisper comprueba que cada frase se entiende, pero no si suena bien: escúchalas. Para repetir una, borra su archivo de `salida/frases/` o cambia el texto.

## Voces

Todas son sintéticas y las genera [Chatterbox Multilingual](https://github.com/resemble-ai/chatterbox), de Resemble AI (MIT). El audio lleva una marca de agua inaudible que lo identifica como sintético.

| Idioma | Voz | Licencia |
| --- | --- | --- |
| Español | `voces/es.flac`: no es de nadie, se creó a partir de una descripción | Propia |
| Inglés | La que trae el modelo | MIT |
| Árabe | `voces/ar.ogg`: un fragmento de [ClArTTS](https://huggingface.co/datasets/MBZUAI/ClArTTS) (MBZUAI) | CC BY 4.0: hay que citarlo, y se cita en `/licencias.txt` |
