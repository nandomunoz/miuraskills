"""Genera las tomas con un motor. Lo lanza voz.py dentro del entorno de ese motor: no se usa a mano.

    python motores.py <motor> <trabajos.json>

Cada trabajo: {"texto", "idioma", "voz", "ref", "ref_texto", "descripcion", "velocidad", "semilla", "salida"}.
"""
import hashlib, json, os, re, sys, urllib.request
from pathlib import Path

import numpy as np
import soundfile as sf

from catalogo import KOKORO, nombre, normal

CASA = Path(os.environ["VOZ_CASA"])
PROPIA = Path(__file__).resolve().parent.parent / "voces" / "es-propia.flac"


def baja(url, ruta):
    """Descarga a un nombre provisional, para no dejar a medias un modelo si se corta."""
    if not ruta.exists():
        ruta.parent.mkdir(parents=True, exist_ok=True)
        parcial = ruta.with_name(ruta.name + ".parte")
        print(f"Descargando {ruta.name}…", flush=True)
        urllib.request.urlretrieve(url, parcial)
        parcial.replace(ruta)
    return ruta


def trozos(texto, tope=240):
    """Corta por frases: los modelos grandes se pierden con textos largos."""
    salida = []
    for frase in re.findall(r"[^.!?…。！？؟।]+[.!?…。！？؟।]*[\s»”\"')]*", texto) or [texto]:
        if salida and len(salida[-1]) + len(frase) <= tope:
            salida[-1] += frase
        else:
            salida.append(frase)
    return [t.strip() for t in salida if t.strip()]


def une(partes, sr, pausa=0.28):
    hueco = np.zeros(int(sr * pausa), "f4")
    todo = []
    for parte in partes:
        todo += [np.asarray(parte, "f4").reshape(-1), hueco]
    return np.concatenate(todo[:-1])


def describe(t):
    if t.get("descripcion"):
        return t["descripcion"]
    quien = "man" if t.get("voz") == "hombre" else "woman"
    return f"A {quien} in their thirties, native speaker of {nombre(t['idioma'], True)}, warm and natural conversational voice, medium pace, clear diction"


def piper():
    from piper_tts import PiperVoice, SynthesisConfig
    from piper_tts.download_voices import download_voice
    carpeta = CASA / "modelos" / "piper"
    carpeta.mkdir(parents=True, exist_ok=True)
    abiertas = {}

    def di(t):
        voz, _, hablante = t["voz"].partition("#")
        if voz not in abiertas:
            if not (carpeta / f"{voz}.onnx").exists() or not (carpeta / f"{voz}.onnx.json").exists():
                print(f"Descargando {voz}…", flush=True)
                download_voice(voz, carpeta)
            abiertas[voz] = PiperVoice.load(carpeta / f"{voz}.onnx", download_dir=carpeta)
        v = abiertas[voz]
        # Algo más de variación que la de fábrica: suena menos plano.
        ajustes = SynthesisConfig(speaker_id=v.config.speaker_id_map[hablante] if hablante else None,
                                  length_scale=1.04 / t["velocidad"], noise_scale=0.75, noise_w_scale=0.85)
        partes = [c.audio_float_array for c in v.synthesize(t["texto"], syn_config=ajustes)]
        return une(partes, v.config.sample_rate, .2), v.config.sample_rate
    return di


def kokoro():
    from kokoro_onnx import Kokoro
    origen = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.1/"
    carpeta = CASA / "modelos" / "kokoro"
    modelo = Kokoro(*(str(baja(origen + f, carpeta / f)) for f in ("kokoro-v1.0.onnx", "voices-v1.0.bin")))

    def di(t):
        base, completo = normal(t["idioma"])
        fonetica = KOKORO[completo if completo in KOKORO else base][0]
        return modelo.create(t["texto"], voice=t["voz"], speed=t["velocidad"], lang=fonetica)
    return di


def supertonic():
    from supertonic import TTS
    modelo = TTS(model_dir=CASA / "modelos" / "supertonic", auto_download=True)

    def di(t):
        np.random.seed(t["semilla"])
        audio, _ = modelo.synthesize(t["texto"], voice_style=modelo.get_voice_style(voice_name=t["voz"]), total_steps=12,
                                     speed=1.0 * t["velocidad"], lang=normal(t["idioma"])[0])
        return np.asarray(audio, "f4").reshape(-1), modelo.sample_rate
    return di


def voxcpm():
    import torch
    from voxcpm import VoxCPM
    modelo = VoxCPM.from_pretrained("openbmb/VoxCPM2", load_denoiser=False)
    sr = modelo.tts_model.sample_rate

    def referencia(t):
        """Una descripción da una voz distinta cada vez. Se crea una muestra y las demás frases la imitan, para que sea siempre la misma."""
        desc = describe(t)
        ruta = CASA / "voces" / f"{hashlib.sha1((desc + t['idioma']).encode()).hexdigest()[:12]}.wav"
        if not ruta.exists():
            ruta.parent.mkdir(parents=True, exist_ok=True)
            torch.manual_seed(7)
            sf.write(ruta, modelo.generate(text=f"({desc}){trozos(t['texto'])[0]}"), sr)
        return ruta

    def di(t):
        torch.manual_seed(t["semilla"])
        if t.get("disenar"):
            return modelo.generate(text=f"({describe(t)}){t['texto']}"), sr
        ref = str(t.get("ref") or referencia(t))
        extra = {"prompt_wav_path": ref, "prompt_text": t["ref_texto"]} if t.get("ref_texto") else {}
        return une([modelo.generate(text=x, reference_wav_path=ref, **extra) for x in trozos(t["texto"])], sr), sr
    return di


def chatterbox():
    import shutil
    import torch
    import chatterbox.mtl_tts as mtl
    from huggingface_hub import hf_hub_download
    aparato = "cuda" if torch.cuda.is_available() else "cpu"

    # Los pesos v3 no traen dos tablas del tokenizador que el programa ya calcula solo.
    carga = mtl.S3Gen.load_state_dict

    def tolera(self, pesos, strict=True):
        r = carga(self, pesos, strict=False)
        raros = [k for k in r.missing_keys if not k.startswith("tokenizer.")] + list(r.unexpected_keys)
        if raros:
            raise SystemExit(f"El modelo no encaja: {raros[:5]}")
        return r
    mtl.S3Gen.load_state_dict = tolera

    def abre(espana):
        """Monta la carpeta con los nombres que espera la versión publicada, que no deja elegir modelo."""
        carpeta = CASA / "modelos" / ("chatterbox-es-es" if espana else "chatterbox-v3")
        carpeta.mkdir(parents=True, exist_ok=True)
        comun, propio = "ResembleAI/chatterbox", "ResembleAI/Chatterbox-Multilingual-es-es" if espana else "ResembleAI/chatterbox"
        for repo, archivo, destino in [
            (propio, "t3_es_es.safetensors" if espana else "t3_mtl23ls_v3.safetensors", "t3_mtl23ls_v2.safetensors"),
            (propio, "s3gen_v3.pt", "s3gen.pt"), (propio, "grapheme_mtl_merged_expanded_v1.json", "grapheme_mtl_merged_expanded_v1.json"),
            (comun, "ve.pt", "ve.pt"), (comun, "conds.pt", "conds.pt"), (comun, "Cangjie5_TC.json", "Cangjie5_TC.json"),
        ]:
            if not (carpeta / destino).exists():
                bajado = Path(hf_hub_download(repo, archivo)).resolve()
                try:
                    os.link(bajado, carpeta / destino)
                except OSError:
                    shutil.copy(bajado, carpeta / destino)
        return mtl.ChatterboxMultilingualTTS.from_local(carpeta, aparato)

    estado = {"modelo": None, "espana": None, "ref": None}

    def di(t):
        base, completo = normal(t["idioma"])
        espana = completo == "es-ES"
        ref = str(t.get("ref") or (PROPIA if espana else ""))
        if not ref and base != "en":
            raise SystemExit(f"Chatterbox necesita una muestra de voz («ref») en {nombre(base)}.")
        if estado["espana"] != espana:
            estado["modelo"] = None
            if aparato == "cuda":
                torch.cuda.empty_cache()
            estado.update(modelo=abre(espana), espana=espana, ref="")
        m = estado["modelo"]
        if ref != estado["ref"]:
            if ref:
                m.prepare_conditionals(ref, exaggeration=.5)
            else:
                m.conds = mtl.Conditionals.load(CASA / "modelos/chatterbox-v3/conds.pt", map_location=aparato).to(aparato)
            estado["ref"] = ref
        torch.manual_seed(t["semilla"])
        return une([m.generate(x, language_id=base, exaggeration=.5, cfg_weight=.4, temperature=.7)[0].cpu().numpy() for x in trozos(t["texto"])], m.sr), m.sr
    return di


def omnivoice():
    import torch
    from omnivoice import OmniVoice
    aparato = "cuda:0" if torch.cuda.is_available() else "mps" if torch.backends.mps.is_available() else "cpu"
    modelo = OmniVoice.from_pretrained("k2-fsa/OmniVoice", device_map=aparato, dtype=torch.float32 if aparato == "cpu" else torch.float16)

    def di(t):
        torch.manual_seed(t["semilla"])
        # Sin muestra se elige con atributos fijos, y la semilla cambia el timbre: si hacen falta varias frases, conviene una muestra.
        voz = {"ref_audio": t["ref"], "ref_text": t.get("ref_texto")} if t.get("ref") else {"instruct": "male" if t.get("voz") == "hombre" else "female"}
        return modelo.generate(text=t["texto"], language=normal(t["idioma"])[0], speed=t["velocidad"], **voz)[0], 24000
    return di


def main():
    motor, trabajos = sys.argv[1], json.loads(Path(sys.argv[2]).read_text("utf-8"))
    di = {"piper": piper, "kokoro": kokoro, "supertonic": supertonic, "voxcpm": voxcpm, "chatterbox": chatterbox, "omnivoice": omnivoice}[motor]()
    for n, t in enumerate(trabajos, 1):
        audio, sr = di(t)
        sf.write(t["salida"], np.asarray(audio, "f4").reshape(-1), int(sr), subtype="FLOAT")
        print(f"  {motor} {n}/{len(trabajos)}  {t['idioma']}  {t['texto'][:50]}", flush=True)


main()
