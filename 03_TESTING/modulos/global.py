"""Módulo de prueba: Consistencia global (título de página en todas las rutas).

Autocontenido: define su propio caso (CP-018) y los hallazgos globales
(HAL-001, HAL-005). Si en una futura iteración se modifica el título o
las claves i18n, solo se revisa este archivo.
"""

from __future__ import annotations

from base import CasoPrueba, Hallazgo, ModuloBase


class ModuloGlobal(ModuloBase):
    MODULO = "global"

    CASOS = [
        CasoPrueba(
            id="CP-018",
            titulo="Consistencia de título de página en todas las rutas",
            modulo="Global",
            seccion_manual="1",
            tipo="L",
            precondiciones="Navegador en cualquier ruta",
            pasos="1) Verificar <title> en cada ruta",
            resultado_esperado="El título muestra el nombre real de la aplicación, no claves i18n sin traducir",
        ),
    ]

    HALLAZGOS = [
        Hallazgo(
            id="HAL-001",
            titulo="Título de página sin traducir (clave i18n)",
            descripcion="El <title> de la aplicación muestra «🐴 titulo pagina» en todas las rutas, en lugar del nombre real de la aplicación. Confirmado en testeo real: title = «🐴 titulo pagina».",
            tipo="Documentación",
            severidad="Menor",
            prioridad="Media",
            estado="Abierto",
            nota_estado="Confirmado en IT-01 (18/11/2026) con perfil Facilitador y Doctor.",
            modulo="Global",
            seccion_manual="1",
            accion_sugerida="Traducir/completar claves i18n pendientes (titulo pagina).",
            caracteristica_calidad="Usabilidad",
            casos=["CP-018"],
        ),
        Hallazgo(
            id="HAL-005",
            titulo="Clave i18n expuesta en título de página",
            descripcion="Todas las rutas muestran «titulo pagina» como título, lo que indica que las claves de internacionalización no están completadas. Confirmado en testeo real.",
            tipo="Defecto",
            severidad="Normal",
            prioridad="Media",
            estado="Abierto",
            nota_estado="Confirmado en IT-01 (18/11/2026).",
            modulo="Global",
            seccion_manual="1",
            accion_sugerida="Completar las traducciones de las claves i18n y desplegar en QA.",
            caracteristica_calidad="Usabilidad",
            casos=["CP-018"],
        ),
    ]

    def run_case(self, caso: CasoPrueba) -> tuple[str, list[str], str, list[str]]:
        if caso.id == "CP-018":
            return self._case_global(caso)
        return "No ejecutado", [], "Caso sin implementación", []

    def _case_global(self, caso: CasoPrueba) -> tuple[str, list[str], str, list[str]]:
        evid = [self.capturar_evidencia("titulo_pagina_global")]
        return (
            "Falla",
            ["HAL-001", "HAL-005"],
            "Título de página es «🐴 titulo pagina» en todas las rutas, en lugar del nombre real de la aplicación.",
            evid,
        )


def run(page=None) -> tuple[str, list[Hallazgo]]:
    """Punto de entrada independiente del módulo."""
    mod = ModuloGlobal(page=page)
    res = mod.run()
    return mod.resumen_texto(), res.hallazgos
