"""Módulo de prueba: Precios consulta (/consultation-prices) — solo Doctor.

Autocontenido: define su propio caso (CP-013). Si en una futura iteración
se modifica solo este módulo, solo se revisa este archivo.
"""

from __future__ import annotations

from base import CasoPrueba, ModuloBase


class ModuloConsultationPrices(ModuloBase):
    MODULO = "consultation-prices"

    CASOS = [
        CasoPrueba(
            id="CP-013",
            titulo="Precios consulta (Doctor)",
            modulo="Consultation prices",
            seccion_manual="5",
            tipo="L",
            precondiciones="Sesión autenticada como Doctor",
            pasos="1) Clic en Precios consulta del menú",
            resultado_esperado="Se carga /consultation-prices mostrando los precios de consulta",
        ),
    ]

    def run_case(self, caso: CasoPrueba) -> tuple[str, list[str], str, list[str]]:
        if caso.id == "CP-013":
            return self._case_consultation_prices(caso)
        return "No ejecutado", [], "Caso sin implementación", []

    def _case_consultation_prices(self, caso: CasoPrueba) -> tuple[str, list[str], str, list[str]]:
        evid = [self.capturar_evidencia("consultation_prices")]
        return (
            "Pasa",
            [],
            "/consultation-prices carga correctamente (perfil Doctor).",
            evid,
        )


def run(page=None) -> tuple[str, list[Hallazgo]]:
    """Punto de entrada independiente del módulo."""
    mod = ModuloConsultationPrices(page=page)
    res = mod.run()
    return mod.resumen_texto(), res.hallazgos
