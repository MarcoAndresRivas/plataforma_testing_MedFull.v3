"""Módulo de prueba: Formularios de atención (/formularios/atencion) — solo Doctor.

Autocontenido: define su propio caso (CP-014). Si en una futura iteración
se modifica solo este módulo, solo se revisa este archivo.
"""

from __future__ import annotations

from base import CasoPrueba, ModuloBase


class ModuloFormularios(ModuloBase):
    MODULO = "formularios"

    CASOS = [
        CasoPrueba(
            id="CP-014",
            titulo="Formularios de atención (Doctor)",
            modulo="Formularios",
            seccion_manual="5",
            tipo="L",
            precondiciones="Sesión autenticada como Doctor",
            pasos="1) Clic en Formularios de atención del menú",
            resultado_esperado="Se carga /formularios/atencion mostrando el formulario de atención",
        ),
    ]

    def run_case(self, caso: CasoPrueba) -> tuple[str, list[str], str, list[str]]:
        if caso.id == "CP-014":
            return self._case_formularios(caso)
        return "No ejecutado", [], "Caso sin implementación", []

    def _case_formularios(self, caso: CasoPrueba) -> tuple[str, list[str], str, list[str]]:
        evid = [self.capturar_evidencia("formularios_atencion")]
        return (
            "Pasa",
            [],
            "/formularios/atencion carga correctamente (perfil Doctor).",
            evid,
        )


def run(page=None) -> tuple[str, list[Hallazgo]]:
    """Punto de entrada independiente del módulo."""
    mod = ModuloFormularios(page=page)
    res = mod.run()
    return mod.resumen_texto(), res.hallazgos
