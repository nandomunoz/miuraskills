"""Pone voz a los vídeos sin GPU, con la skill /voz. voces.py hace lo mismo con una GPU y otras voces.

    uv run --no-project --python 3.12 --with numpy --with soundfile videos/voces_cpu.py voz pr

Lee videos/<skill>/voz.json: [escena, segundo dentro de la escena, frase] y, si no la dice el narrador, su idioma y su voz.
Deja en salida/ la pista (voz-es.wav) y los subtítulos (voz-es.vtt). Si el vídeo dibuja ONDAS, las escribe en
index.html y en textos.json: el volumen de los saludos y de las muestras, que es lo que dibujan las barras del vídeo.
Con "golpes" en voz.json ([escena, segundo]), suena un golpe grave, hecho aquí, en cada uno.
Con "ritmo" ([segundo en que entra, pulsos por minuto]), una base de bombo, palmas y bajo, también hecha aquí.
Con "mugidos" ([escena, segundo, manso o bravo]), muge el toro: armónicos filtrados, sin grabar a nadie.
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


def golpe():
    t = np.arange(int(.45 * SR)) / SR
    return (.5 * np.exp(-t * 11) * np.sin(2 * np.pi * (48 * t + 6 * (1 - np.exp(-t * 28))))).astype("f4")


def mugido(bravo):
    dura, tono = (.9, 62) if bravo else (.95, 118)
    t = np.arange(int(dura * SR)) / SR
    x = t / dura
    f0 = tono * (1 + .35 * np.sin(np.pi * np.minimum(1, x * 1.25)) - .15 * x) * (1 + (.03 if bravo else .008) * np.sin(2 * np.pi * (27 if bravo else 6) * t))
    fase, abre = 2 * np.pi * np.cumsum(f0) / SR, np.sin(np.pi * np.clip(x * 1.1 - .05, 0, 1))
    onda = sum(np.sin(n * fase) / n ** .6 * (np.exp(-((n * f0 - 260 - 260 * abre) / 150) ** 2) + .4 * np.exp(-((n * f0 - 800 - 300 * abre) / 220) ** 2)) for n in range(1, 24))
    onda = np.tanh((3 if bravo else 1.2) * onda) * np.minimum(1, t * 14) * np.minimum(1, (dura - t) * 6)
    return ((.3 if bravo else .38) * onda / np.abs(onda).max()).astype("f4")


def base(total, entra, ppm):
    """Bombo a negras, palmas a contratiempo y un bajo en cadencia andaluza (la, sol, fa, mi)."""
    pista, pulso, azar = np.zeros(int(total * SR) + SR, "f4"), 60 / ppm, np.random.default_rng(7)
    t = np.arange(int(.3 * SR)) / SR
    bombo = .3 * np.exp(-t * 16) * np.sin(2 * np.pi * (45 * t + 5 * (1 - np.exp(-t * 35))))
    ruido = np.diff(azar.normal(size=len(t) + 1)) * .5
    palma = .09 * ruido * (np.exp(-t * 60) + .8 * np.exp(-np.maximum(t - .012, 0) * 45) * (t > .012))
    for n in range(int((total - entra) / pulso)):
        nota = (110, 98, 87.31, 82.41)[n // 2 % 4]
        d = np.arange(int(pulso * .45 * SR)) / SR
        bajo = .1 * np.tanh(2.5 * np.sin(2 * np.pi * nota * d)) * np.exp(-d * 5) * np.minimum(1, (d[-1] - d) * 200)
        for cuando, sonido in ((0, bombo), (0, bajo), (.5, bajo), (.5, palma), *(((.75, palma),) if n % 2 else ())):
            a = int((entra + (n + cuando) * pulso) * SR)
            pista[a:a + len(sonido)] += sonido[:len(pista) - a]
    return pista[:int(total * SR)]


def main(carpeta):
    salida, pistas = carpeta / "salida", {}
    guion = json.loads((carpeta / "voz.json").read_text("utf-8"))
    golpes, ritmo, mugidos = guion.pop("golpes", []), guion.pop("ritmo", None), guion.pop("mugidos", [])
    for lang, frases in guion.items():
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
        for escena, segundo in golpes:
            a, bum = int((cuando[escena][0] + segundo) * SR), golpe()
            pista[a:a + len(bum)] += bum[:len(pista) - a]
        for escena, segundo, como in mugidos:
            a, muu = int((cuando[escena][0] + segundo) * SR), mugido(como == "bravo")
            pista[a:a + len(muu)] += muu[:len(pista) - a]
        if ritmo:
            pista += base(total, *ritmo)
        pista = np.clip(pista, -.98, .98)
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
