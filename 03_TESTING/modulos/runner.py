"""Orquestador de pruebas modulares de PWA_LOGIN.

Permite ejecutar todos los módulos o uno solo, de forma independiente.
Cada módulo es autocontenido: si en una futura iteración se modifica una
pantalla, solo se revisa el módulo correspondiente.

Uso:
    python runner.py                  # ejecuta todos los módulos
    python runner.py --modulo login   # ejecuta solo el módulo login
    python runner.py --modulo alertas # ejecuta solo el módulo alertas
"""

from __future__ import annotations

import argparse
import importlib
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

MODULOS_DISPONIBLES = {
    "login": "login",
    "dashboard": "dashboard",
    "perfil": "perfil",
    "equipo-medico": "equipo-medico",
    "ingresos": "ingresos",
    "calendar": "calendar",
    "consultation-types": "consultation-types",
    "consultation-prices": "consultation-prices",
    "formularios": "formularios",
    "cerrar_sesion": "cerrar_sesion",
    "global": "global",
}


def ejecutar_modulo(nombre: str, page=None) -> None:
    """Importa y ejecuta un módulo concreto, imprimiendo su resumen."""
    modulo_nombre = MODULOS_DISPONIBLES.get(nombre)
    if modulo_nombre is None:
        print(f"Módulo no reconocido: {nombre}. Disponibles: {', '.join(MODULOS_DISPONIBLES)}")
        return

    try:
        modulo = importlib.import_module(modulo_nombre)
    except ImportError as exc:
        print(f"Error importando módulo {modulo_nombre}: {exc}")
        return

    if not hasattr(modulo, "run"):
        print(f"El módulo {modulo_nombre} no tiene función run().")
        return

    inst = None
    for attr in dir(modulo):
        obj = getattr(modulo, attr)
        if (
            isinstance(obj, type)
            and obj.__name__.startswith("Modulo")
            and obj.__name__ != "ModuloBase"
            and getattr(obj, "__module__", "") == modulo.__name__
        ):
            inst = obj(page=page)
            break

    if inst is None:
        print(f"No se encontró clase concreta en {modulo_nombre}.")
        return

    r = inst.run()
    print(inst.resumen_texto())
    print("-" * 60)
    return r


def ejecutar_todos(page=None) -> None:
    """Ejecuta todos los módulos en orden y muestra un resumen consolidado."""
    total_casos = 0
    total_pasan = 0
    total_fallan = 0
    total_hallazgos = 0

    for nombre in MODULOS_DISPONIBLES:
        modulo_nombre = MODULOS_DISPONIBLES[nombre]
        try:
            modulo = importlib.import_module(modulo_nombre)
        except ImportError as exc:
            print(f"Error importando {modulo_nombre}: {exc}")
            continue

        if not hasattr(modulo, "run"):
            continue

        inst = None
        for attr in dir(modulo):
            obj = getattr(modulo, attr)
            if (
                isinstance(obj, type)
                and obj.__name__.startswith("Modulo")
                and obj.__name__ != "ModuloBase"
                and getattr(obj, "__module__", "") == modulo.__name__
            ):
                inst = obj(page=page)
                break

        if inst is None:
            continue

        r = inst.run()
        print(inst.resumen_texto())
        print("-" * 60)

        total_casos += r.total_casos
        total_pasan += r.pasan + r.pasan_obs
        total_fallan += r.fallan
        total_hallazgos += len(r.hallazgos)

    print("=== RESUMEN CONSOLIDADO ===")
    print(f"Módulos ejecutados: {len(MODULOS_DISPONIBLES)}")
    print(f"Casos totales: {total_casos}")
    print(f"Casos exitosos (Pasa + Pasa con obs): {total_pasan}")
    print(f"Casos que fallan: {total_fallan}")
    print(f"Hallazgos totales: {total_hallazgos}")
    if total_casos > 0:
        tasa = round(total_pasan / total_casos * 100, 1)
        print(f"Tasa de éxito global: {tasa}%")


def main() -> None:
    parser = argparse.ArgumentParser(description="Orquestador de pruebas modulares PWA_LOGIN")
    parser.add_argument(
        "--modulo",
        choices=list(MODULOS_DISPONIBLES.keys()),
        help="Ejecuta solo el módulo indicado (por defecto: todos)",
    )
    args = parser.parse_args()

    if args.modulo:
        ejecutar_modulo(args.modulo)
    else:
        ejecutar_todos()


if __name__ == "__main__":
    main()
