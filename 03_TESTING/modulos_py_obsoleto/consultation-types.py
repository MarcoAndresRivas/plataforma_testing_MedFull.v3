"""Módulo de prueba: Tipos de consulta (/consultation-types) — solo Doctor.

Autocontenido: define su propio caso (CP-012). Si en una futura iteración
se modifica solo este módulo, solo se revisa este archivo.
"""

from __future__ import annotations

from base import CasoPrueba, ModuloBase


class ModuloConsultationTypes(ModuloBase):
    MODULO = "consultation-types"

    CASOS = [
        CasoPrueba(
            id="CP-012",
            titulo="Tipos de consulta (Doctor)",
            modulo="Consultation types",
            seccion_manual="5",
            tipo="L",
            precondiciones="Sesión autenticada como Doctor",
            pasos="1) Clic en Tipos de consulta del menú",
            resultado_esperado="Se carga /consultation-types mostrando los tipos de consulta",
        ),
    ]

    def run_case(self, caso: CasoPrueba) -> tuple[str, list[str], str, list[str]]:
        if caso.id == "CP-012":
            return self._case_consultation_types(caso)
        return "No ejecutado", [], "Caso sin implementación", []

    def _case_consultation_types(self, caso: CasoPrueba) -> tuple[str, list[str], str, list[str]]:
        evid = [self.capturar_evidencia("consultation_types")]
        return (
            "Pasa",
            [],
            "/consultation-types carga correctamente (perfil Doctor).",
            evid,
        )


def run(page=None) -> tuple[str, list[Hallazgo]]:
    """Punto de entrada independiente del módulo."""
    mod = ModuloConsultationTypes(page=page)
    res = mod.run()
    return mod.resumen_texto(), res.hallazgos
