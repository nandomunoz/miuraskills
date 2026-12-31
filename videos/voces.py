#!/usr/bin/env python3
"""Pone voz a los vídeos en los tres idiomas, sin conexión y con Chatterbox Multilingual (Resemble AI, MIT).

    python videos/voces.py <carpeta del modelo es-es> [illo/es 16-61/ar ...]

Lee videos/<skill>/voz.json: [escena, segundo dentro de la escena, frase]. De cada frase hace varias
tomas y se queda con la que mejor entiende Whisper. Deja en videos/<skill>/salida/ la pista (voz-es.wav)
y los subtítulos (voz-es.vtt). Las frases ya hechas se guardan en salida/frases y no se repiten.

Necesita una GPU de unos 6 GB, FFmpeg y un entorno de Python con: chatterbox-tts (con t3_model),
faster-whisper y librosa. El modelo es-es (acento de España) está en
https://huggingface.co/ResembleAI/Chatterbox-Multilingual-es-es (MIT). El origen de las voces: videos/README.md.
"""
import difflib, hashlib, json, re, subprocess, sys, unicodedata, warnings
from pathlib import Path
import librosa, numpy as np, soundfile as sf, torch
warnings.filterwarnings("ignore")
import chatterbox.mtl_tts as mtl
from faster_whisper import WhisperModel

ROOT = Path(__file__).resolve().parent
VOICE = {"es": ROOT / "voces/es.flac", "en": None, "ar": ROOT / "voces/ar.ogg"}  # None: la voz del propio modelo
SOURCE = {"video": ROOT.parent / "skills/video/ejemplo/index.html"}
TAKES, FASTEST = 4, 1.14
NUMBERS = {"es": {"16": "dieciséis", "61": "sesenta y uno", "1": "un"}, "en": {"16": "sixteen", "61": "sixty-one", "1": "one"}, "ar": {"16": "السادسة عشرة", "61": "الحادية والستين"}}

load = mtl.S3Gen.load_state_dict
mtl.S3Gen.load_state_dict = lambda self, weights, strict=True: load(self, weights, strict=False)


def scenes(name):
    """Cuándo empieza y acaba cada escena, con las mismas cuentas que motor/video.js."""
    html, at, out = SOURCE.get(name, ROOT / name / "index.html").read_text(), 0, {}
    for tag in re.findall(r'<section class="escena[^>]*>', html):
        dur = float(re.search(r'data-dur="([\d.]+)"', tag)[1])
        enter = re.search(r'data-entrada="(\w+)"', tag)
        start = max(0, at - (0 if not enter or enter[1] in ("barrido", "corte") else min(0.7, dur / 2)))
        at = start + dur
        out[re.search(r'id="([\w-]+)"', tag)[1]] = (start, at)
    return out, at


def letters(text, lang):
    text = re.sub(r"\d+", lambda m: NUMBERS[lang].get(m[0], m[0]), text.lower())
    text = "".join(c for c in unicodedata.normalize("NFD", text) if not unicodedata.combining(c))
    return "".join(c for c in text if c.isalnum())


def trim(wav, rate):
    _, (a, b) = librosa.effects.trim(wav, top_db=38)
    wav = wav[max(0, a - int(.03 * rate)):b + int(.1 * rate)].copy()
    n = int(.012 * rate)
    wav[:n] *= np.linspace(0, 1, n)
    wav[-n:] *= np.linspace(1, 0, n)
    return wav


def say(model, ear, text, lang):
    best = None
    for take in range(TAKES * 2):
        torch.manual_seed(700 + take)
        wav = trim(model.generate(text, language_id=lang, exaggeration=.5, cfg_weight=.4, temperature=.7)[0].numpy(), model.sr)
        parts = list(ear.transcribe(np.pad(librosa.resample(wav, orig_sr=model.sr, target_sr=16000), 4000), language=lang, beam_size=5, condition_on_previous_text=False)[0])
        heard = " ".join(p.text.strip() for p in parts)
        match = difflib.SequenceMatcher(None, letters(text, lang), letters(heard, lang)).ratio()
        sure = float(np.mean([p.avg_logprob for p in parts])) if parts else -9
        tone, _, _ = librosa.pyin(wav, fmin=65, fmax=450, sr=model.sr, hop_length=512)
        tone = tone[~np.isnan(tone)]
        swing = 12 * np.log2(np.percentile(tone, 90) / np.percentile(tone, 10)) if len(tone) > 5 else 0
        pace = len(letters(text, lang)) / (len(wav) / model.sr)
        score = match * 4 + sure + .04 * min(swing, 10) - (1 if not 7 < pace < 20 else 0)
        if best is None or score > best[0]:
            best = (score, match, heard, wav)
        if take + 1 >= TAKES and best[1] > .97:
            break
    return best


def stamp(t):
    return "%02d:%02d:%06.3f" % (t // 3600, t % 3600 // 60, t % 60)


def main():
    spanish, only = Path(sys.argv[1]), sys.argv[2:]
    names = sorted(p.parent.name for p in ROOT.glob("*/voz.json") if p.parent.name not in ("voz", "pr", "miura", "portada"))  # esos, con voces_cpu.py
    try:  # en la GPU va mucho más rápido, si cuBLAS y cuDNN de CUDA 12 están en LD_LIBRARY_PATH
        ear = WhisperModel("large-v3-turbo", device="cuda", compute_type="int8_float16")
        list(ear.transcribe(np.zeros(16000, "<f4"), language="es")[0])
    except (RuntimeError, ValueError):
        ear = WhisperModel("large-v3-turbo", device="cpu", compute_type="int8", cpu_threads=10)
    for lang in ("es", "en", "ar"):
        jobs = [n for n in names if not only or f"{n}/{lang}" in only or n in only or lang in only]
        if not jobs:
            continue
        model = None
        for name in jobs:
            out = ROOT / name / "salida"
            (out / "frases").mkdir(parents=True, exist_ok=True)
            when, total = scenes(name)
            cues, clips = json.loads((ROOT / name / "voz.json").read_text())[lang], []
            for scene, offset, text in cues:
                path = out / "frases" / f"{lang}-{hashlib.sha1(text.encode()).hexdigest()[:12]}.wav"
                if not path.exists():
                    if model is None:
                        model = mtl.ChatterboxMultilingualTTS.from_local(spanish, "cuda", t3_model="t3_es_es.safetensors") if lang == "es" else mtl.ChatterboxMultilingualTTS.from_pretrained("cuda", t3_model="v3")
                        if VOICE[lang]:
                            model.prepare_conditionals(str(VOICE[lang]), exaggeration=.5)
                    _, match, heard, wav = say(model, ear, text, lang)
                    sf.write(path, wav, model.sr)
                    print(f"{name}/{lang} {match:.2f} {len(wav) / model.sr:.1f}s {heard}" + ("  <-- REVISAR: " + text if match < .95 else ""), flush=True)
                clips.append((when[scene][0] + offset, when[scene][1], text, path))
            track, vtt = np.zeros(int(total * 48000), "f4"), ["WEBVTT", ""]
            for i, (start, end, text, path) in enumerate(clips):
                room = min(end + .1, clips[i + 1][0] - .15 if i + 1 < len(clips) else total) - start
                length = sf.info(path).duration
                speed = min(FASTEST, max(1, length / room))
                if length / speed > room + .02:
                    print(f"{name}/{lang} NO CABE: {length / speed:.1f}s en {room:.1f}s: {text}", flush=True)
                raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-af", f"atempo={speed:.4f},aresample=48000,loudnorm=I=-16:TP=-2:LRA=7,aresample=48000", "-ac", "1", "-f", "f32le", "-"], stdout=subprocess.PIPE, check=True).stdout
                clip = np.frombuffer(raw, "<f4")
                at = int(start * 48000)
                clip = clip[:len(track) - at]
                track[at:at + len(clip)] += clip
                vtt += [f"{stamp(start)} --> {stamp(start + len(clip) / 48000)}", text, ""]
            sf.write(out / f"voz-{lang}.wav", track, 48000)
            (out / f"voz-{lang}.vtt").write_text("\n".join(vtt))
            print(f"{name}/{lang} lista, {total:.1f}s", flush=True)
        del model
        torch.cuda.empty_cache()


main()
