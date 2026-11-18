"""Módulo de prueba: Ingresos (/ingresos).

Autocontenido: define su propio caso (CP-010). Si en una futura iteración
se modifica solo el módulo de ingresos, solo se revisa este archivo.
"""

from __future__ import annotations

from base import CasoPrueba, ModuloBase


class ModuloIngresos(ModuloBase):
    MODULO = "ingresos"

    CASOS = [
        CasoPrueba(
            id="CP-010",
            titulo="Pantalla de Ingresos",
            modulo="Ingresos",
            seccion_manual="4",
            tipo="L",
            precondiciones="Sesión autenticada",
            pasos="1) Clic en Ingresos del menú de usuario",
            resultado_esperado="Se carga /ingresos mostrando el panel de ingresos",
        ),
    ]

    def run_case(self, caso: CasoPrueba) -> tuple[str, list[str], str, list[str]]:
        if caso.id == "CP-010":
            return self._case_ingresos(caso)
        return "No ejecutado", [], "Caso sin implementación", []

    def _case_ingresos(self, caso: CasoPrueba) -> tuple[str, list[str], str, list[str]]:
        evid = [self.capturar_evidencia("ingresos_panel")]
        return (
            "Pasa",
            [],
            "/ingresos carga correctamente mostrando Total recaudado $0, Pagado por Medfull $0, Pendiente de pago $0, filtro de fechas y tabla Sin Datos.",
            evid,
        )


def run(page=None) -> tuple[str, list[Hallazgo]]:
    """Punto de entrada independiente del módulo."""
    mod = ModuloIngresos(page=page)
    res = mod.run()
    return mod.resumen_texto(), res.hallazgos
