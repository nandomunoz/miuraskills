"""Lee {"modelo", "hablante", "salida", "textos"} por la entrada y escribe un WAV por texto. Imprime las duraciones."""
import json, sys, wave
from piper import PiperVoice, SynthesisConfig

p = json.load(sys.stdin)
voz = PiperVoice.load(p["modelo"])
ajustes = SynthesisConfig(speaker_id=p.get("hablante"))
duraciones = []
for i, texto in enumerate(p["textos"]):
    ruta = f'{p["salida"]}/{i}.wav'
    with wave.open(ruta, "wb") as w:
        voz.synthesize_wav(texto, w, syn_config=ajustes)
    with wave.open(ruta, "rb") as w:
        duraciones.append(round(w.getnframes() / w.getframerate(), 2))
print(json.dumps(duraciones))
