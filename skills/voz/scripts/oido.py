"""Escucha las tomas con Whisper, puntúa cada una y termina la elegida (silencios, volumen y formato).
Lo lanza voz.py en su propio entorno: no se usa a mano.

    python oido.py puntua <trabajos.json> <notas.json> [gpu]     [{"texto", "idioma", "salida"}]
    python oido.py termina <trabajos.json> <segundos.json>       [{"toma", "archivo"}]
"""
import difflib, json, math, os, re, sys, unicodedata
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.signal import resample_poly

from catalogo import normal


def letras(texto, idioma):
    """Solo letras y números, sin tildes y con las cifras en palabras: es lo que se compara con lo que oye Whisper."""
    from num2words import num2words

    def cifra(m):
        try:
            return " " + num2words(int(m[0]), lang=idioma) + " "
        except (NotImplementedError, OverflowError, ValueError):
            return m[0]
    texto = re.sub(r"\d+", cifra, texto.lower())
    texto = "".join(c for c in unicodedata.normalize("NFD", texto) if unicodedata.category(c) != "Mn")
    return "".join(c for c in texto if c.isalnum())


def recorta(audio, sr):
    """Quita el silencio de los extremos y deja un margen corto, sin chasquidos."""
    paso = max(1, int(sr * .01))
    fuerza = np.array([np.sqrt(np.mean(audio[i:i + paso] ** 2)) for i in range(0, len(audio), paso)])
    suena = np.flatnonzero(fuerza > max(fuerza.max() * 10 ** (-42 / 20), 1e-5)) if len(fuerza) else []
    if not len(suena):
        return audio
    audio = audio[max(0, suena[0] * paso - int(.05 * sr)):(suena[-1] + 1) * paso + int(.12 * sr)].copy()
    n = min(int(.012 * sr), len(audio) // 2)
    audio[:n] *= np.linspace(0, 1, n)
    audio[len(audio) - n:] *= np.linspace(1, 0, n)
    return audio


def puntua(trabajos, notas, gpu):
    from faster_whisper import WhisperModel
    carpeta = Path(os.environ["VOZ_CASA"]) / "modelos" / "whisper"
    oye = None
    if gpu:
        try:  # si faltan las librerías de CUDA falla al usarlo, no al abrirlo
            oye = WhisperModel("large-v3-turbo", device="cuda", compute_type="int8_float16", download_root=str(carpeta))
            list(oye.transcribe(np.zeros(16000, "f4"), language="es")[0])
        except (RuntimeError, ValueError):
            oye = None
    oye = oye or WhisperModel("small", device="cpu", compute_type="int8", download_root=str(carpeta))
    conoce, salida = set(oye.supported_languages), []
    for t in trabajos:
        audio, sr = sf.read(t["salida"], dtype="float32")
        nota = {"segundos": round(len(audio) / sr, 2), "parecido": None, "oido": "", "puntos": 0}
        idioma = normal(t["idioma"])[0]
        if not len(audio) or np.abs(audio).max() < .01:
            nota.update(parecido=0, puntos=-9, oido="(silencio)")
        elif idioma in conoce:
            d = math.gcd(sr, 16000)
            partes = list(oye.transcribe(np.pad(resample_poly(audio, 16000 // d, sr // d).astype("f4"), 4000), language=idioma, beam_size=5,
                                         condition_on_previous_text=False,
                                         # Sin esto escribe a veces en caracteres tradicionales, y no coincide con el texto.
                                         initial_prompt="以下是普通话的句子。" if idioma == "zh" else None)[0])
            nota["oido"] = " ".join(p.text.strip() for p in partes)
            nota["parecido"] = round(difflib.SequenceMatcher(None, letras(t["texto"], idioma), letras(nota["oido"], idioma), autojunk=False).ratio(), 3)
            nota["puntos"] = round(4 * nota["parecido"] + (float(np.mean([p.avg_logprob for p in partes])) if partes else -9), 3)
        salida.append(nota)
    Path(notas).write_text(json.dumps(salida, ensure_ascii=False), "utf-8")


def termina(trabajos, segundos):
    import pyloudnorm
    duran = []
    for t in trabajos:
        audio, sr = sf.read(t["toma"], dtype="float32")
        audio = recorta(audio, sr)
        medidor = pyloudnorm.Meter(sr)
        # El medidor necesita 0,4 s: a las frases más cortas se les añade silencio solo para medir.
        fuerza = medidor.integrated_loudness(np.pad(audio, (0, max(0, int(.5 * sr) - len(audio)))))
        if math.isfinite(fuerza):
            audio = audio * 10 ** ((-16 - fuerza) / 20)
        pico = np.abs(audio).max()
        if pico > .84:  # -1,5 dB, para que el MP3 no sature
            audio = audio * (.84 / pico)
        ruta = Path(t["archivo"])
        ruta.parent.mkdir(parents=True, exist_ok=True)
        sf.write(ruta, audio, sr, **({"subtype": "PCM_16"} if ruta.suffix in (".wav", ".flac") else {}))
        duran.append(round(len(audio) / sr, 2))
    Path(segundos).write_text(json.dumps(duran), "utf-8")


trabajos = json.loads(Path(sys.argv[2]).read_text("utf-8"))
puntua(trabajos, sys.argv[3], "gpu" in sys.argv[4:]) if sys.argv[1] == "puntua" else termina(trabajos, sys.argv[3])
