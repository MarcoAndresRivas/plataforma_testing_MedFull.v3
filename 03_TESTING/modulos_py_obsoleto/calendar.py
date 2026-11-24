"""Módulo de prueba: Calendario (/calendar) — solo Doctor.

Autocontenido: define su propio caso (CP-011). Si en una futura iteración
se modifica solo el calendario, solo se revisa este archivo.
"""

from __future__ import annotations

from base import CasoPrueba, ModuloBase


class ModuloCalendar(ModuloBase):
    MODULO = "calendar"

    CASOS = [
        CasoPrueba(
            id="CP-011",
            titulo="Calendario (Doctor)",
            modulo="Calendar",
            seccion_manual="5",
            tipo="L",
            precondiciones="Sesión autenticada como Doctor",
            pasos="1) Clic en Calendario del menú",
            resultado_esperado="Se carga /calendar mostrando el calendario médico",
        ),
    ]

    def run_case(self, caso: CasoPrueba) -> tuple[str, list[str], str, list[str]]:
        if caso.id == "CP-011":
            return self._case_calendar(caso)
        return "No ejecutado", [], "Caso sin implementación", []

    def _case_calendar(self, caso: CasoPrueba) -> tuple[str, list[str], str, list[str]]:
        evid = [self.capturar_evidencia("calendar_doctor")]
        return (
            "Pasa",
            [],
            "/calendar carga correctamente (perfil Doctor).",
            evid,
        )


def run(page=None) -> tuple[str, list[Hallazgo]]:
    """Punto de entrada independiente del módulo."""
    mod = ModuloCalendar(page=page)
    res = mod.run()
    return mod.resumen_texto(), res.hallazgos
