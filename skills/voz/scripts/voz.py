"""Crea voces en local con modelos abiertos.

    uv run --no-project --python 3.12 voz.py equipo                          qué puede mover este ordenador y qué hay instalado
    uv run --no-project --python 3.12 voz.py idiomas [es-ES ja ...]          qué motores y voces hay, el recomendado primero
    uv run --no-project --python 3.12 voz.py instalar <motor> [...]          prepara el entorno de un motor
    uv run --no-project --python 3.12 voz.py crear <guion.json> <carpeta>    genera los audios
    uv run --no-project --python 3.12 voz.py disenar <pedido.json> <carpeta> inventa una voz a partir de una descripción (VoxCPM2)

Todo lo que descarga queda en ~/.cache/miuraskills/voz, o en la carpeta de la variable VOZ_CASA.
Opciones: --no-comercial deja usar voces y modelos que no permiten uso comercial o no aclaran su licencia.
"""
import json, os, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from catalogo import MOTORES, NOMBRES, dudosa, nombre, normal, orden, voces

AQUI = Path(__file__).resolve().parent
CASA = Path(os.environ.get("VOZ_CASA") or Path.home() / ".cache" / "miuraskills" / "voz").resolve()
OIDO = ["faster-whisper==1.2.1", "num2words==0.5.14", "pyloudnorm==0.1.1", "soundfile", "scipy", "requests"]
FORMATOS = ("mp3", "wav", "flac", "ogg")
BIEN, RONDAS = .9, 3


def gpu():
    """(nombre, GB) de la GPU NVIDIA con más memoria, o None."""
    try:
        r = subprocess.run(["nvidia-smi", "--query-gpu=name,memory.total", "--format=csv,noheader,nounits"], capture_output=True, text=True)
    except OSError:
        return None
    filas = [f.rsplit(",", 1) for f in r.stdout.splitlines() if "," in f] if r.returncode == 0 else []
    datos = [(n.strip(), round(int(m) / 1024, 1)) for n, m in filas if m.strip().isdigit()]
    return max(datos, key=lambda d: d[1], default=None)


def puede(motor, tarjeta):
    # Una de 8 GB anuncia algo menos.
    return not MOTORES[motor]["vram"] or bool(tarjeta and tarjeta[1] >= MOTORES[motor]["vram"] - .3)


def python(motor):
    return CASA / "entornos" / motor / ("Scripts/python.exe" if os.name == "nt" else "bin/python")


def listo(motor):
    return (CASA / "entornos" / motor / "listo").exists()


def instalar(motores):
    """Prepara a la vez los entornos que falten: cada uno va en su carpeta."""
    faltan = [m for m in dict.fromkeys([*motores, "oido"]) if not listo(m)]
    with ThreadPoolExecutor() as hilos:
        fallos = [f for f in hilos.map(instala, faltan) if f]
    if fallos:
        raise SystemExit("\n".join(fallos))


def instala(motor):
    """Devuelve el fallo, si lo hay."""
    uv = os.environ.get("UV") or shutil.which("uv")
    if not uv:
        return "Falta uv: https://docs.astral.sh/uv/"
    entorno = CASA / "entornos" / motor
    print(f"Preparando {motor} en {entorno}…", flush=True)
    paquetes = OIDO if motor == "oido" else MOTORES[motor]["paquetes"]
    # En Windows, el PyTorch normal no lleva CUDA: «auto» elige el que toca según la tarjeta.
    torch = ["--torch-backend=auto"] if motor != "oido" and MOTORES[motor]["vram"] else []
    for orden_ in (["venv", "--quiet", "--clear", "--python", "3.12", str(entorno)],
                   ["pip", "install", "--quiet", "--python", str(python(motor)), *torch, *paquetes]):
        if subprocess.run([uv, *orden_]).returncode:
            return f"No se ha podido instalar {motor}."
    (entorno / "listo").touch()


def lanza(motor, script, *args):
    entorno = {**os.environ, "VOZ_CASA": str(CASA), "PYTHONUTF8": "1", "PYTHONWARNINGS": "ignore", "TRANSFORMERS_VERBOSITY": "error", "HF_HUB_DISABLE_SYMLINKS_WARNING": "1", "HF_HUB_DISABLE_PROGRESS_BARS": "1",
               "HF_HOME": os.environ.get("HF_HOME") or str(CASA / "modelos" / "huggingface")}
    if subprocess.run([str(python(motor)), str(AQUI / script), *map(str, args)], env=entorno).returncode:
        raise SystemExit(f"Ha fallado {script} con {motor}: el motivo está justo encima.")


def equipo():
    tarjeta = gpu()
    CASA.mkdir(parents=True, exist_ok=True)
    print("GPU NVIDIA:", f"{tarjeta[0]}, {tarjeta[1]} GB" if tarjeta else "no se ha encontrado")
    print("Disco libre:", round(shutil.disk_usage(CASA).free / 1e9), "GB en", CASA)
    for motor, m in MOTORES.items():
        estado = "va bien aquí" if puede(motor, tarjeta) else f"pide una GPU NVIDIA de {m['vram']} GB"
        print(f"  {motor:<11} {estado:<32} {'instalado' if listo(motor) else 'sin instalar'}, ~{m['disco']} GB. {m['licencia']}")


def elige(codigo, tarjeta, permiso=False):
    """[(motor, [(voz, licencia)])] que se pueden usar aquí, del más natural al más sencillo."""
    salida = []
    for motor in orden(codigo):
        buenas = [v for v in voces(motor, codigo) if permiso or not dudosa(v[1])]
        if buenas and puede(motor, tarjeta):
            salida.append((motor, buenas))
    return salida


def idiomas(codigos, permiso):
    tarjeta = gpu()
    if not codigos:
        for codigo in sorted(NOMBRES, key=nombre):
            aqui = [m for m, _ in elige(codigo, tarjeta)]
            nota = ", ".join(aqui) if aqui else ("solo sin uso comercial" if elige(codigo, tarjeta, True) else "solo con GPU")
            print(f"{codigo:<3} {nombre(codigo):<14} {nota}")
        print("\nOtros idiomas, hasta más de 600: omnivoice, con GPU y sin uso comercial.")
        return
    for codigo in codigos:
        base, completo = normal(codigo)
        print(f"\n{completo} ({nombre(codigo)})")
        aqui = dict(elige(codigo, tarjeta, permiso))
        for motor in orden(codigo):
            if motor in aqui:
                print(f"  {motor}: " + ", ".join(f"{v} [{l}]" for v, l in aqui[motor]))
            else:
                print(f"  {motor}: no aquí, " + (f"pide una GPU de {MOTORES[motor]['vram']} GB" if not puede(motor, tarjeta) else "su licencia pide --no-comercial"))


def lee(ruta):
    try:
        return json.loads(Path(ruta).read_text("utf-8-sig"))
    except (OSError, json.JSONDecodeError) as fallo:
        raise SystemExit(f"No se puede leer {ruta}: {fallo}")


def prepara(guion, carpeta, base, permiso):
    """Comprueba el guion entero antes de descargar o generar nada."""
    tarjeta, frases, vistos = gpu(), [], set()
    comun = {k: v for k, v in guion.items() if k != "frases"}
    if not guion.get("frases"):
        raise SystemExit("El guion no tiene «frases».")
    for n, f in enumerate(guion["frases"], 1):
        f = {**comun, **f}
        falta = [k for k in ("id", "idioma", "texto") if not str(f.get(k) or "").strip()]
        if falta:
            raise SystemExit(f"A la frase {n} le falta: {', '.join(falta)}.")
        f["formato"] = f.get("formato", "mp3")
        if f["formato"] not in FORMATOS:
            raise SystemExit(f"Formato desconocido: {f['formato']}. Valen {', '.join(FORMATOS)}.")
        f["archivo"] = (carpeta / f"{f['id']}.{f['formato']}").resolve()
        if carpeta not in f["archivo"].parents:
            raise SystemExit(f"El id «{f['id']}» se sale de la carpeta.")
        if f["archivo"] in vistos:
            raise SystemExit(f"El id «{f['id']}» está repetido.")
        vistos.add(f["archivo"])
        if f.get("ref"):
            f["ref"] = str((base / f["ref"]).resolve())
            if not Path(f["ref"]).is_file():
                raise SystemExit(f"No existe la muestra {f['ref']}.")
        opciones = elige(f["idioma"], tarjeta, permiso)
        motor = f.get("motor")
        if motor and motor not in MOTORES:
            raise SystemExit(f"Motor desconocido: {motor}. Hay {', '.join(MOTORES)}.")
        if not motor and (f.get("ref") or f.get("descripcion")):
            # Solo los modelos grandes imitan una muestra o siguen una descripción.
            validos = ("voxcpm",) if f.get("descripcion") and not f.get("ref") else ("voxcpm", "chatterbox", "omnivoice")
            motor = next((m for m in validos if voces(m, f["idioma"]) and puede(m, tarjeta) and (permiso or not MOTORES[m].get("no_comercial"))), None)
            if not motor:
                raise SystemExit(f"«{f['id']}»: imitar una muestra o describir una voz pide una GPU NVIDIA de 6 a 8 GB.")
        if not motor:
            # Si dicen la voz, manda la voz.
            motor = next((m for m, vs in opciones if not f.get("voz") or f["voz"] in dict(vs)), None)
        if not motor:
            raise SystemExit(f"«{f['id']}»: no hay {'esa voz' if f.get('voz') else 'ninguna voz'} para {f['idioma']} en este ordenador. Mira: voz.py idiomas {f['idioma']}")
        if f.get("ref") and motor not in ("voxcpm", "chatterbox", "omnivoice") or f.get("descripcion") and motor != "voxcpm":
            raise SystemExit(f"«{f['id']}»: {motor} no imita muestras ni sigue descripciones.")
        todas = dict(voces(motor, f["idioma"]))
        if not todas:
            raise SystemExit(f"{motor} no habla {f['idioma']}.")
        f["voz"] = f.get("voz") or next((v for v, l in todas.items() if permiso or not dudosa(l)), next(iter(todas)))
        if f["voz"] not in todas and motor == "piper":
            raise SystemExit(f"«{f['voz']}» no está en el catálogo de {f['idioma']}: {', '.join(todas)}.")
        if f["voz"] not in todas:
            raise SystemExit(f"{motor} no tiene la voz «{f['voz']}» en {f['idioma']}: {', '.join(todas)}.")
        if f["voz"] == "muestra" and not f.get("ref"):
            raise SystemExit(f"«{f['id']}»: chatterbox necesita una muestra de voz («ref») en {f['idioma']}.")
        f["licencia"] = todas[f["voz"]]
        if not permiso and (dudosa(f["licencia"]) or MOTORES[motor].get("no_comercial")):
            raise SystemExit(f"«{f['id']}»: la licencia de {f['voz']} es {f['licencia']}. Si no es para uso comercial, añade --no-comercial.")
        f["velocidad"] = float(f.get("velocidad", 1))
        if not .7 <= f["velocidad"] <= 1.5:
            raise SystemExit(f"«{f['id']}»: la velocidad va de 0.7 a 1.5.")
        if f["velocidad"] != 1 and motor in ("voxcpm", "chatterbox"):
            print(f"Aviso: {motor} no cambia la velocidad; «{f['id']}» sale a la suya.")
        f["motor"] = motor
        frases.append(f)
    return frases, tarjeta


def crear(ruta, carpeta, permiso):
    guion, carpeta = lee(ruta), Path(carpeta).resolve()
    frases, tarjeta = prepara(guion, carpeta, Path(ruta).resolve().parent, permiso)
    instalar(f["motor"] for f in frases)
    # Los modelos grandes no dan dos veces lo mismo: se hacen varias tomas y se queda la mejor.
    for f in frases:
        f["mejor"] = None
    with tempfile.TemporaryDirectory(prefix="voz-") as tmp:
        tmp, pendientes = Path(tmp), frases
        for ronda in range(RONDAS):
            tomas = []
            for i, f in enumerate(frases):
                if f not in pendientes:
                    continue
                for k in range(int(guion.get("tomas", 3)) if MOTORES[f["motor"]]["vram"] else 1):
                    tomas.append((f, {**{c: f.get(c) for c in ("texto", "idioma", "voz", "ref", "ref_texto", "descripcion", "velocidad")},
                                      "semilla": 700 + ronda * 10 + k, "salida": str(tmp / f"{i}-{ronda}-{k}.wav")}))
            for motor in dict.fromkeys(f["motor"] for f, _ in tomas):
                (tmp / "trabajos.json").write_text(json.dumps([t for f, t in tomas if f["motor"] == motor], ensure_ascii=False), "utf-8")
                lanza(motor, "motores.py", motor, tmp / "trabajos.json")
            (tmp / "trabajos.json").write_text(json.dumps([t for _, t in tomas], ensure_ascii=False), "utf-8")
            print("Escuchando el resultado…", flush=True)
            lanza("oido", "oido.py", "puntua", tmp / "trabajos.json", tmp / "notas.json", *(["gpu"] if tarjeta and tarjeta[1] >= 3 else []))
            for (f, t), nota in zip(tomas, lee(tmp / "notas.json")):
                if not f["mejor"] or nota["puntos"] > f["mejor"]["puntos"]:
                    f["mejor"] = {**nota, "toma": t["salida"]}
            # Kokoro dice siempre lo mismo: repetirlo no sirve.
            pendientes = [f for f in pendientes if f["motor"] != "kokoro" and f["mejor"]["parecido"] is not None and f["mejor"]["parecido"] < BIEN]
            if not pendientes:
                break
        (tmp / "trabajos.json").write_text(json.dumps([{"toma": f["mejor"]["toma"], "archivo": str(f["archivo"])} for f in frases], ensure_ascii=False), "utf-8")
        lanza("oido", "oido.py", "termina", tmp / "trabajos.json", tmp / "segundos.json")
        for f, dura in zip(frases, lee(tmp / "segundos.json")):
            f["mejor"]["segundos"] = dura
    informe = [{"archivo": f["archivo"].relative_to(carpeta).as_posix(), "idioma": normal(f["idioma"])[1], "motor": f["motor"], "voz": Path(f["ref"]).name if f.get("ref") else f["voz"],
                "licencia": f["licencia"], "fuente": MOTORES[f["motor"]]["url"], "texto": f["texto"], "segundos": f["mejor"]["segundos"],
                "parecido": f["mejor"]["parecido"], "oido": f["mejor"]["oido"]} for f in frases]
    (carpeta / "voces.json").write_text(json.dumps(informe, ensure_ascii=False, indent=2), "utf-8")
    print()
    for i in informe:
        nota = "sin revisar: Whisper no sabe este idioma" if i["parecido"] is None else f"se entiende al {i['parecido']:.0%}" + ("" if i["parecido"] >= BIEN else f"  <-- ESCUCHAR. Ha oído: {i['oido']}")
        print(f"{i['archivo']}  {i['motor']}/{i['voz']}  {i['segundos']} s  {nota}")
    print("Audios e informe (voces.json) en", carpeta)


def disenar(ruta, carpeta):
    """{"nombre", "idioma", "texto", "descripcion" (en inglés), "tomas"} → nombre-1.wav, nombre-2.wav… para elegir de oído."""
    p, carpeta = lee(ruta), Path(carpeta).resolve()
    falta = [k for k in ("nombre", "idioma", "texto", "descripcion") if not p.get(k)]
    if falta:
        raise SystemExit(f"Falta: {', '.join(falta)}.")
    if not voces("voxcpm", p["idioma"]):
        raise SystemExit(f"VoxCPM2 no habla {p['idioma']}.")
    if not puede("voxcpm", gpu()):
        raise SystemExit("Diseñar una voz pide una GPU NVIDIA de 8 GB.")
    if Path(p["nombre"]).name != p["nombre"]:
        raise SystemExit("El nombre no puede llevar carpetas.")
    instalar(["voxcpm"])
    carpeta.mkdir(parents=True, exist_ok=True)
    trabajos = [{**p, "disenar": True, "velocidad": 1, "semilla": 1000 + k, "salida": str(carpeta / f"{p['nombre']}-{k + 1}.wav")} for k in range(int(p.get("tomas", 4)))]
    with tempfile.TemporaryDirectory(prefix="voz-") as tmp:
        (Path(tmp) / "trabajos.json").write_text(json.dumps(trabajos, ensure_ascii=False), "utf-8")
        lanza("voxcpm", "motores.py", "voxcpm", Path(tmp) / "trabajos.json")
    print("Muestras en", carpeta)


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    args = [a for a in sys.argv[1:] if a != "--no-comercial"]
    permiso = len(args) < len(sys.argv) - 1
    que, resto = (args[0], args[1:]) if args else ("", [])
    if que == "equipo":
        equipo()
    elif que == "idiomas":
        idiomas(resto, permiso)
    elif que == "instalar" and resto and all(m in MOTORES for m in resto):
        instalar(resto)
        print("Listo. Los modelos se descargan la primera vez que se usan.")
    elif que == "crear" and len(resto) == 2:
        crear(*resto, permiso)
    elif que == "disenar" and len(resto) == 2:
        disenar(*resto)
    else:
        raise SystemExit(__doc__)


main()
