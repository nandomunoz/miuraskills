"""Pone voz a los vídeos sin GPU, con la skill /voz. voces.py hace lo mismo con una GPU y otras voces.

    uv run --no-project --python 3.12 --with numpy --with soundfile videos/voces_cpu.py voz pr

Lee videos/<skill>/voz.json: [escena, segundo dentro de la escena, frase] y, si no la dice el narrador, su idioma y su voz.
Deja en salida/ la pista (voz-es.wav) y los subtítulos (voz-es.vtt). Si el vídeo dibuja ONDAS, las escribe en
index.html y en textos.json: el volumen de los saludos y de las muestras, que es lo que dibujan las barras del vídeo.
"""
import hashlib, json, re, subprocess, sys
from pathlib import Path

import numpy as np
import soundfile as sf

VIDEOS = Path(__file__).resolve().parent
SR, BARRAS = 48000, 44
NARRADOR = {"es": ("es-ES", "M1"), "en": ("en-US", "M1"), "ar": ("ar", "M1")}


def escenas(carpeta):
    """Cuándo empieza y acaba cada escena, con las mismas cuentas que motor/video.js."""
    fin, salida = 0, {}
    for tag in re.findall(r'<section class="escena[^>]*>', (carpeta / "index.html").read_text("utf-8")):
        dur, entrada = float(re.search(r'data-dur="([\d.]+)"', tag)[1]), re.search(r'data-entrada="(\w+)"', tag)
        inicio = max(0, fin - (0 if not entrada or entrada[1] in ("barrido", "corte") else min(.7, dur / 2)))
        fin = inicio + dur
        salida[re.search(r'id="([\w-]+)"', tag)[1]] = (inicio, fin)
    return salida, fin


def reloj(t):
    return "%02d:%02d:%06.3f" % (t // 3600, t % 3600 // 60, t % 60)


def main(carpeta):
    salida, pistas = carpeta / "salida", {}
    for lang, frases in json.loads((carpeta / "voz.json").read_text("utf-8")).items():
        pistas[lang] = []
        for escena, segundo, texto, *quien in frases:
            idioma, voz = quien or NARRADOR[lang]
            pistas[lang].append((escena, segundo, texto, idioma, voz, hashlib.sha1(f"{voz}{idioma}{texto}".encode()).hexdigest()[:12]))
    unicas = {f[5]: {"id": f[5], "texto": f[2], "idioma": f[3], "voz": f[4]} for fs in pistas.values() for f in fs}
    faltan = [f for clave, f in unicas.items() if not (salida / "frases" / f"{clave}.wav").exists()]
    if faltan:
        salida.mkdir(exist_ok=True)
        (salida / "guion.json").write_text(json.dumps({"formato": "wav", "frases": faltan}, ensure_ascii=False), "utf-8")
        subprocess.run([sys.executable, VIDEOS.parent / "skills/voz/scripts/voz.py", "crear", salida / "guion.json", salida / "frases"], check=True)
    cuando, total = escenas(carpeta)
    ondas = {}
    for lang, frases in pistas.items():
        pista, vtt, libre = np.zeros(int(total * SR), "f4"), ["WEBVTT", ""], 0
        for escena, segundo, texto, idioma, voz, clave in frases:
            audio, sr = sf.read(salida / "frases" / f"{clave}.wav", dtype="float32")
            dura, inicio = len(audio) / sr, cuando[escena][0] + segundo
            if inicio < libre or inicio + dura > cuando[escena][1]:
                print(f"{lang} NO CABE en {escena} {segundo}: {dura:.1f} s: {texto}")
            libre = inicio + dura
            en48 = np.interp(np.arange(int(dura * SR)) / SR, np.arange(len(audio)) / sr, audio).astype("f4")
            a = int(inicio * SR)
            en48 = en48[:len(pista) - a]
            pista[a:a + len(en48)] += en48
            vtt += [f"{reloj(inicio)} --> {reloj(libre)}", texto, ""]
            if escena in ("idiomas", "elige") and (idioma, voz) != NARRADOR[lang]:
                fuerza = np.array([np.sqrt(np.mean(t ** 2)) for t in np.array_split(audio, BARRAS)])
                ondas.setdefault(lang, []).append([segundo, round(dura, 2), *(int(x) for x in np.round(100 * fuerza / fuerza.max()))])
        sf.write(salida / f"voz-{lang}.wav", pista, SR)
        (salida / f"voz-{lang}.vtt").write_text("\n".join(vtt), "utf-8", newline="\n")
        print(f"{carpeta.name} {lang}: {total:.1f} s")
    pagina, textos = carpeta / "index.html", carpeta / "textos.json"
    if "const ONDAS" not in pagina.read_text("utf-8"):
        return
    lineas = [f"const ONDAS = {json.dumps(ondas[lang])};" for lang in ("es", "en", "ar")]
    pagina.write_text(re.sub(r"const ONDAS = .*;", lambda _: lineas[0], pagina.read_text("utf-8")), "utf-8", newline="\n")
    datos = json.loads(textos.read_text("utf-8"))
    datos["textos"] = [fila for fila in datos["textos"] if not fila[0].startswith("const ONDAS")] + [lineas]
    textos.write_text(json.dumps(datos, ensure_ascii=False, indent=2) + "\n", "utf-8", newline="\n")


for nombre in sys.argv[1:]:
    main(VIDEOS / nombre)
