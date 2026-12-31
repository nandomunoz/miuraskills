"""Qué motor habla cada idioma, con qué voces y con qué licencia. Solo datos: lo leen los demás scripts."""

# vram: GB de una GPU NVIDIA con los que va bien (0: le basta la CPU). disco: GB que ocupa, más o menos, con su entorno.
MOTORES = {
    "voxcpm": {"nombre": "VoxCPM2", "vram": 8, "disco": 12, "licencia": "Apache-2.0", "url": "https://huggingface.co/openbmb/VoxCPM2",
               "paquetes": ["voxcpm==2.0.3"]},
    "chatterbox": {"nombre": "Chatterbox Multilingual", "vram": 6, "disco": 12, "licencia": "MIT", "url": "https://github.com/resemble-ai/chatterbox",
                   "paquetes": ["chatterbox-tts==0.1.7", "setuptools<81"]},
    "supertonic": {"nombre": "Supertonic 3", "vram": 0, "disco": 1, "licencia": "OpenRAIL-M", "url": "https://huggingface.co/Supertone/supertonic-3",
                   "paquetes": ["supertonic==1.3.1"]},
    "kokoro": {"nombre": "Kokoro 82M", "vram": 0, "disco": 1, "licencia": "Apache-2.0", "url": "https://huggingface.co/hexgrad/Kokoro-82M",
               "paquetes": ["kokoro-onnx==0.7.0", "soundfile"]},
    "piper": {"nombre": "Piper", "vram": 0, "disco": 1, "licencia": "GPL-3.0 (el programa); cada voz, la suya", "url": "https://github.com/OHF-Voice/piper1-gpl",
              "paquetes": ["piper-tts[ja,th,zh]==1.9.3", "soundfile"]},
    "omnivoice": {"nombre": "OmniVoice", "vram": 6, "disco": 12, "licencia": "CC-BY-NC: sin uso comercial", "url": "https://huggingface.co/k2-fsa/OmniVoice",
                  "paquetes": ["omnivoice==0.2.1"], "no_comercial": True},
}

VOXCPM = "ar da de el en es fi fr he hi id it ja km ko lo ms my nl no pl pt ru sv sw th tl tr vi zh".split()
CHATTERBOX = "ar da de el en es fi fr he hi it ja ko ms nl no pl pt ru sv sw tr zh".split()
SUPERTONIC = "ar bg cs da de el en es et fi fr hi hr hu id it ja ko lt lv nl pl pt ro ru sk sl sv tr uk vi".split()

# Con el código de su fonética (eSpeak). El orden es el de preferencia. Japonés y chino piden otra fonética: no se usan aquí.
KOKORO = {
    "en-US": ("en-us", ["af_heart", "am_michael", "af_bella", "am_fenrir"]),
    "en-GB": ("en-gb", ["bf_emma", "bm_george", "bf_isabella", "bm_fable"]),
    "es": ("es", ["ef_dora", "em_alex"]),
    "fr-FR": ("fr-fr", ["ff_siwis"]),
    "hi-IN": ("hi", ["hf_alpha", "hm_omega", "hf_beta", "hm_psi"]),
    "it-IT": ("it", ["if_sara", "im_nicola"]),
    "pt-BR": ("pt-br", ["pf_dora", "pm_alex"]),
}

# voz[#hablante] y licencia, sacada de la ficha (MODEL_CARD) de cada voz. Las que no dejan claro si se pueden usar van
# marcadas con «sin aclarar», y las NC no permiten uso comercial. No están las que dicen «todos los derechos reservados».
PIPER = {
    "af-ZA": [("google-medium", "CC BY-SA 4.0")], "ar-JO": [("clartts-medium", "CC BY 4.0")],
    "as-IN": [("rasa_female-medium", "CC BY 4.0"), ("rasa_male-medium", "CC BY 4.0")], "bg-BG": [("dimitar-medium", "CC0")],
    "bn-BD": [("google-medium", "CC BY-SA 4.0")], "bn-IN": [("rasa_female-medium", "CC BY 4.0"), ("rasa_male-medium", "CC BY 4.0")],
    "ca-ES": [("upc_ona-medium", "CC BY-SA 3.0"), ("upc_pau-x_low", "CC BY-SA 3.0")],
    "cs-CZ": [("kasandra-medium", "CC BY 4.0"), ("jirka-medium", "CC0")], "cy-GB": [("bu_tts-medium", "CC BY")],
    "da-DK": [("talesyntese-medium", "CC0")], "de-DE": [("thorsten-high", "CC0"), ("kerstin-medium", "CC0")],
    "el-GR": [("rapunzelina-medium", "CC0")], "en-GB": [("cori-high", "dominio público"), ("aru-medium#02", "CC BY 4.0"), ("alba-medium", "CC BY 4.0")],
    "en-US": [("ljspeech-high", "dominio público"), ("joe-medium", "CC0"), ("kristin-medium", "dominio público")],
    "es-AR": [("daniela-high", "CC BY-SA 4.0")], "es-ES": [("sharvard-medium#F", "CC BY 3.0"), ("davefx-medium", "CC0"), ("sharvard-medium#M", "CC BY 3.0")],
    "es-MX": [("claude-high", "Apache-2.0"), ("ald-medium", "Unlicense")], "et-EE": [("news-medium", "CC BY")],
    "eu-ES": [("maider-medium", "CC BY 4.0"), ("antton-medium", "CC BY 4.0")], "fa-IR": [("amir-medium", "CC0"), ("ganji-medium", "CC0")],
    "fi-FI": [("harri-medium", "CC0")], "fr-FR": [("siwis-medium", "CC BY 4.0"), ("gilles-medium", "CC0")],
    "gu-IN": [("google-medium", "CC BY-SA 4.0")], "he-IL": [("saspeech-medium", "sin aclarar")],
    "hi-IN": [("rasa_female-medium", "CC BY 4.0"), ("rasa_male-medium", "CC BY 4.0")], "hu-HU": [("anna-medium", "CC0"), ("imre-medium", "CC0")],
    "hy-AM": [("gor-medium", "GPL-2.0")], "id-ID": [("news_tts-medium", "CC BY-NC-SA 4.0")], "is-IS": [("talromur-medium", "CC BY 4.0")],
    "it-IT": [("serena-high", "CC BY 4.0"), ("paola-medium", "CC0")], "ja-JP": [("kokoro-medium", "CC0")], "ka-GE": [("natia-medium", "sin aclarar")],
    "kk-KZ": [("issai-high", "CC BY 4.0")], "kn-IN": [("google-medium", "CC BY-SA 4.0")], "ko-KR": [("kss-medium", "CC BY-NC-SA 4.0")],
    "ku-TR": [("berfin_renas-medium", "CC BY-NC 4.0")], "lb-LU": [("marylux-medium", "CC BY-NC-SA 4.0")], "lt-LT": [("reginute1-medium", "CC BY 4.0")],
    "lv-LV": [("aivars-medium", "CC0")], "ml-IN": [("google-medium", "CC BY-SA 4.0")], "mr-IN": [("google-medium", "CC BY-SA 4.0")],
    "ne-NP": [("chitwan-medium", "CC0")], "nl-BE": [("nathalie-medium", "CC0"), ("rdh-medium", "CC0")], "nl-NL": [("alex-medium", "CC0"), ("ronnie-medium", "CC0")],
    "no-NO": [("nvcc-medium", "CC0"), ("talesyntese-medium", "CC0")], "or-IN": [("rasa_female-medium", "CC BY 4.0"), ("rasa_male-medium", "CC BY 4.0")],
    "pl-PL": [("gosia-medium", "CC0"), ("darkman-medium", "CC0")], "pt-BR": [("faber-medium", "CC0"), ("cadu-medium", "CC0")], "pt-PT": [("tugão-medium", "CC0")],
    "ro-RO": [("mihai-medium", "CC0")], "ru-RU": [("natasha-medium", "CC BY 4.0"), ("dmitri-medium", "CC0")], "si-LK": [("google-medium", "CC BY-SA 4.0")],
    "sk-SK": [("lili-medium", "CC0")], "sl-SI": [("artur-medium", "CC BY 4.0")], "sq-AL": [("edon-medium", "CC0")],
    "sr-RS": [("serbski_institut-medium", "CC BY-NC-SA 4.0")], "st-ZA": [("google-medium", "CC BY-SA 4.0")],
    "sv-SE": [("alma-medium", "CC BY 4.0"), ("nst-medium", "CC0")], "sw-CD": [("lanfrica-medium", "sin aclarar")], "ta-IN": [("google-medium", "CC BY-SA 4.0")],
    "te-IN": [("padmavathi-medium", "CC BY 4.0"), ("venkatesh-medium", "CC BY 4.0")], "th-TH": [("tsync2-medium", "CC BY-NC-SA 3.0")],
    "tn-ZA": [("google-medium", "CC BY-SA 4.0")], "tr-TR": [("dfki-medium", "CC BY-NC-SA 4.0")], "tt-RU": [("issai_female-medium", "CC BY 4.0")],
    "uk-UA": [("tetiana-high", "Apache-2.0"), ("mykyta-high", "Apache-2.0")], "ur-PK": [("aegis_female-medium", "MIT"), ("fasih-medium", "MIT")],
    "vi-VN": [("vais1000-medium", "CC BY 4.0")], "xh-ZA": [("google-medium", "CC BY-SA 4.0")], "zh-CN": [("chaowen-medium", "CC0")],
}

# código: (en español, en inglés). El inglés se usa para describir voces a los modelos.
NOMBRES = {
    "af": ("afrikáans", "Afrikaans"), "ar": ("árabe", "Arabic"), "as": ("asamés", "Assamese"), "bg": ("búlgaro", "Bulgarian"), "bn": ("bengalí", "Bengali"),
    "ca": ("catalán", "Catalan"), "cs": ("checo", "Czech"), "cy": ("galés", "Welsh"), "da": ("danés", "Danish"), "de": ("alemán", "German"), "el": ("griego", "Greek"),
    "en": ("inglés", "English"), "es": ("español", "Spanish"), "et": ("estonio", "Estonian"), "eu": ("euskera", "Basque"), "fa": ("persa", "Persian"),
    "fi": ("finés", "Finnish"), "fr": ("francés", "French"), "gu": ("guyaratí", "Gujarati"), "he": ("hebreo", "Hebrew"), "hi": ("hindi", "Hindi"),
    "hr": ("croata", "Croatian"), "hu": ("húngaro", "Hungarian"), "hy": ("armenio", "Armenian"), "id": ("indonesio", "Indonesian"), "is": ("islandés", "Icelandic"),
    "it": ("italiano", "Italian"), "ja": ("japonés", "Japanese"), "ka": ("georgiano", "Georgian"), "kk": ("kazajo", "Kazakh"), "km": ("jemer", "Khmer"),
    "kn": ("canarés", "Kannada"), "ko": ("coreano", "Korean"), "ku": ("kurdo", "Kurdish"), "lb": ("luxemburgués", "Luxembourgish"), "lo": ("lao", "Lao"),
    "lt": ("lituano", "Lithuanian"), "lv": ("letón", "Latvian"), "ml": ("malayalam", "Malayalam"), "mr": ("maratí", "Marathi"), "ms": ("malayo", "Malay"),
    "my": ("birmano", "Burmese"), "ne": ("nepalí", "Nepali"), "nl": ("neerlandés", "Dutch"), "no": ("noruego", "Norwegian"), "or": ("oriya", "Odia"),
    "pl": ("polaco", "Polish"), "pt": ("portugués", "Portuguese"), "ro": ("rumano", "Romanian"), "ru": ("ruso", "Russian"), "si": ("cingalés", "Sinhala"),
    "sk": ("eslovaco", "Slovak"), "sl": ("esloveno", "Slovenian"), "sq": ("albanés", "Albanian"), "sr": ("serbio", "Serbian"), "st": ("sesotho", "Sesotho"),
    "sv": ("sueco", "Swedish"), "sw": ("suajili", "Swahili"), "ta": ("tamil", "Tamil"), "te": ("telugu", "Telugu"), "th": ("tailandés", "Thai"),
    "tl": ("tagalo", "Tagalog"), "tn": ("setsuana", "Tswana"), "tr": ("turco", "Turkish"), "tt": ("tártaro", "Tatar"), "uk": ("ucraniano", "Ukrainian"),
    "ur": ("urdu", "Urdu"), "vi": ("vietnamita", "Vietnamese"), "xh": ("xhosa", "Xhosa"), "zh": ("chino", "Chinese"),
}
ACENTOS = {"es-ES": "Spanish from Spain, Castilian accent", "es-MX": "Mexican Spanish", "es-AR": "Argentinian Spanish", "en-US": "American English", "en-GB": "British English",
           "pt-BR": "Brazilian Portuguese", "pt-PT": "European Portuguese", "fr-CA": "Canadian French", "nl-BE": "Flemish"}
ALIAS = {"nb": "no", "nn": "no", "fil": "tl", "iw": "he", "in": "id", "cmn": "zh"}
# La variante que se toma cuando solo dicen el idioma. La de los demás es la única que hay o la primera.
HABITUAL = {"es": "es-ES", "en": "en-US", "pt": "pt-BR", "nl": "nl-NL", "bn": "bn-IN"}


def normal(codigo):
    """es, ES_es o nb-NO → (es, es-ES), (es, es-ES), (no, no-NO)."""
    base, _, pais = codigo.strip().replace("_", "-").partition("-")
    base = ALIAS.get(base.lower(), base.lower())
    if pais:
        return base, f"{base}-{pais.upper()}"
    return base, HABITUAL.get(base) or next((c for c in PIPER if c.startswith(base + "-")), base)


def nombre(codigo, ingles=False):
    base, completo = normal(codigo)
    if ingles and completo in ACENTOS:
        return ACENTOS[completo]
    return NOMBRES.get(base, (base, base))[ingles]


def voces(motor, codigo):
    """Las voces de un motor en un idioma, [(voz, licencia)]. Vacío si no lo habla."""
    base, completo = normal(codigo)
    licencia = MOTORES[motor]["licencia"]
    if motor == "piper":
        # Otra variante del mismo idioma vale si no hay la que piden, pero sin confundir acentos: se ve en el nombre de la voz.
        variante = completo if completo in PIPER else next((c for c in PIPER if c.startswith(base + "-")), None)
        return [(f"{variante.replace('-', '_')}-{v}", l) for v, l in PIPER.get(variante, [])]
    if motor == "kokoro":
        variante = next((c for c in (completo, base) if c in KOKORO), None)
        return [(v, licencia) for v in KOKORO[variante][1]] if variante else []
    if motor == "supertonic":
        return [(v, licencia) for v in ("F1", "M1", "F2", "M2", "F3", "M3", "F4", "M4", "F5", "M5")] if base in SUPERTONIC else []
    if motor == "chatterbox":
        # La voz propia del modelo es inglesa; en español de España hay una nuestra. Los demás idiomas piden una muestra.
        if completo == "es-ES":
            return [("es-propia", licencia)]
        return [("modelo", licencia)] if base == "en" else ([("muestra", licencia)] if base in CHATTERBOX else [])
    if motor == "voxcpm":
        return [("mujer", licencia), ("hombre", licencia)] if base in VOXCPM else []
    return [("mujer", licencia), ("hombre", licencia)]


def orden(codigo):
    """Los motores que hablan un idioma, del más natural al más sencillo."""
    base, completo = normal(codigo)
    lista = ["voxcpm", "chatterbox", "supertonic", "kokoro", "piper", "omnivoice"]
    if completo == "es-ES":  # tiene su propio modelo, con acento de España
        lista = ["chatterbox", "voxcpm", "supertonic", "kokoro", "piper", "omnivoice"]
    if base == "en":  # las voces mejor puntuadas de Kokoro son las inglesas
        lista = ["voxcpm", "chatterbox", "kokoro", "supertonic", "piper", "omnivoice"]
    return [m for m in lista if voces(m, codigo) and voces(m, codigo)[0][0] != "muestra"]


def dudosa(licencia):
    return "NC" in licencia or "sin aclarar" in licencia
