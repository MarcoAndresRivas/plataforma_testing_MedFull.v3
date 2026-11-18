"""Actualiza los datos del panel (js/datos.js) desde la fuente única.

Lee los CSV de datos, copia a evidencias/ las evidencias
nuevas citadas en los CSV y reescribe el bloque DATOS de js/datos.js.
index.html, css/ y el resto de js/ no se tocan: la página arma todas las tablas,
tarjetas, contadores y el informe a partir de DATOS al abrirse.

Uso (desde la carpeta de la plataforma):
    python herramientas/actualizar_panel.py            # valida, copia evidencias y actualiza
    python herramientas/actualizar_panel.py --revisar  # valida y muestra qué cambiaría, sin escribir
"""
import csv
import json
import shutil
import sys
from collections import Counter
from pathlib import Path

HERRAMIENTAS = Path(__file__).resolve().parent
PANEL = HERRAMIENTAS.parent
DATOS_JS = PANEL / "js" / "datos.js"
EVIDENCIAS = PANEL / "evidencias"
FUENTE = PANEL.parent / "03_TESTING" / "datos"
DATOS_CSV = FUENTE
TABLAS = ["casos", "hallazgos", "ejecucion", "iteraciones"]
IMAGENES = (".png", ".jpg", ".jpeg", ".gif", ".webp")
MARCA = "const DATOS = "


def leer_csv(nombre: str) -> list:
    with (DATOS_CSV / f"{nombre}.csv").open(encoding="utf-8-sig", newline="") as fh:
        return list(csv.DictReader(fh, delimiter=";"))


def validar() -> list:
    """Comprobaciones básicas antes de escribir: archivos y columnas esperadas."""
    errores = []
    if not DATOS_CSV.is_dir():
        return [f"No existe la carpeta de datos {DATOS_CSV}."]
    for tabla in TABLAS:
        if not (DATOS_CSV / f"{tabla}.csv").is_file():
            errores.append(f"Falta {tabla}.csv en {DATOS_CSV}.")
    if errores:
        return errores

    with (DATOS_CSV / "iteraciones.csv").open(encoding="utf-8-sig", newline="") as fh:
        columnas = csv.DictReader(fh, delimiter=";").fieldnames
    esperadas = ["id", "fecha", "sistema", "version", "ambiente", "cuenta", "alcance", "modo",
                 "informe_original", "resumen"]
    if columnas != esperadas:
        errores.append(f"Columnas de iteraciones.csv: {columnas} (se esperaban {esperadas}).")
    return errores


def rutas(valor: str) -> list:
    return [p.strip() for p in (valor or "").split(",") if p.strip()]


def plana(ruta: str) -> str:
    """Las evidencias se guardan planas en evidencias/, por nombre de archivo."""
    return "evidencias/" + Path(ruta.replace("\\", "/")).name


def numero_iteracion(it: str) -> int:
    digitos = "".join(ch for ch in it if ch.isdigit())
    return int(digitos) if digitos else 0


def construir(tablas: dict, archivos: list) -> dict:
    casos, hallazgos, ejecucion = tablas["casos"], tablas["hallazgos"], tablas["ejecucion"]
    it_stats = {}
    claves = {"Pasa": "pasa", "Pasa con observaciones": "obs", "Parcial": "parcial", "Falla": "falla",
              "No ejecutado": "no_ejecutado", "Fuera de alcance": "fuera_alcance", "Bloqueado": "bloqueado"}
    for e in ejecucion:
        st = it_stats.setdefault(e["iteracion"], {"total": 0, **{v: 0 for v in claves.values()}})
        st["total"] += 1
        if e["resultado"] in claves:
            st[claves[e["resultado"]]] += 1
    # Evidencia de un caso: su última ejecución (iteración más alta) con evidencias.
    caso_evidencias, nivel = {}, {}
    for e in ejecucion:
        if rutas(e["evidencias"]) and numero_iteracion(e["iteracion"]) >= nivel.get(e["caso"], -1):
            nivel[e["caso"]] = numero_iteracion(e["iteracion"])
            caso_evidencias[e["caso"]] = [plana(p) for p in rutas(e["evidencias"])]
    hallazgo_evidencias = {h["id"]: [plana(p) for p in rutas(h["evidencias"])] for h in hallazgos if rutas(h["evidencias"])}
    imagenes = [f for f in archivos if f.lower().endswith(IMAGENES)]
    return {
        **tablas,
        "it_stats": it_stats,
        "sev_count": dict(Counter(h["severidad"] for h in hallazgos)),
        "mod_h_count": dict(Counter(h["modulo"] for h in hallazgos)),
        "mod_c_count": dict(Counter(c["modulo"] for c in casos)),
        "sys_c_count": dict(Counter(c["sistema"] for c in casos)),
        "caso_evidencias": caso_evidencias,
        "hallazgo_evidencias": hallazgo_evidencias,
        "totales": {"casos": len(casos), "hallazgos": len(hallazgos), "ejecuciones": len(ejecucion),
                    "iteraciones": len(tablas["iteraciones"]), "evidencias": len(imagenes)},
        "archivos_evidencia": archivos,
    }


def evidencias_por_copiar(tablas: dict) -> tuple:
    """Evidencias citadas en los CSV que todavía no están en evidencias/."""
    nuevas, faltantes, origen = [], [], {}
    referencias = [p for e in tablas["ejecucion"] for p in rutas(e["evidencias"])]
    referencias += [p for h in tablas["hallazgos"] for p in rutas(h["evidencias"])]
    for ruta in referencias:
        nombre = Path(ruta.replace("\\", "/")).name
        if nombre in origen or (EVIDENCIAS / nombre).exists():
            origen.setdefault(nombre, ruta)
            continue
        origen[nombre] = ruta
        fuente = FUENTE / ruta
        if not fuente.is_file():
            fuente = PANEL / ruta
        (nuevas if fuente.is_file() else faltantes).append((nombre, fuente))
    return nuevas, faltantes


def main() -> int:
    revisar = "--revisar" in sys.argv
    errores = validar()
    if errores:
        print(f"Los datos tienen {len(errores)} errores; corrígelos antes de actualizar el panel:")
        for e in errores:
            print("  -", e)
        return 1

    tablas = {t: leer_csv(t) for t in TABLAS}
    nuevas, faltantes = evidencias_por_copiar(tablas)
    for nombre, fuente in faltantes:
        print(f"Aviso: no existe la evidencia {fuente} (referenciada como {nombre}).")

    texto = DATOS_JS.read_bytes().decode("utf-8")
    if MARCA not in texto:
        print(f"No se encontró «{MARCA.strip()}» en {DATOS_JS.relative_to(PANEL)}; no se modificó nada.")
        return 1
    inicio = texto.index(MARCA) + len(MARCA)
    anterior, largo = json.JSONDecoder().raw_decode(texto[inicio:])
    archivos = sorted({p.name for p in EVIDENCIAS.iterdir() if p.is_file()} | {n for n, _ in nuevas})
    datos = construir(tablas, archivos)

    for clave in ("casos", "hallazgos", "ejecucion", "iteraciones", "archivos_evidencia"):
        antes, ahora = len(anterior.get(clave, [])), len(datos[clave])
        if antes != ahora:
            print(f"{clave}: {antes} -> {ahora}")
    cambios = [t for t in TABLAS if anterior.get(t) != datos[t]]
    print(f"Tablas con cambios: {', '.join(cambios) if cambios else 'ninguna'} · evidencias nuevas: {len(nuevas)}")
    if revisar:
        print("Modo revisión: no se escribió nada.")
        return 0
    if not cambios and not nuevas and anterior == datos:
        print("El panel ya está al día.")
        return 0

    for nombre, fuente in nuevas:
        shutil.copy2(fuente, EVIDENCIAS / nombre)
    nl = "\r\n" if "\r\n" in texto else "\n"
    bloque = json.dumps(datos, ensure_ascii=False, indent=2).replace("\n", nl)
    DATOS_JS.write_bytes((texto[:inicio] + bloque + texto[inicio + largo:]).encode("utf-8"))
    print("Panel actualizado: js/datos.js")
    return 0


if __name__ == "__main__":
    sys.exit(main())
