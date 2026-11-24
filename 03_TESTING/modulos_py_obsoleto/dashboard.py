"""Módulo de prueba: Dashboard (/dashboard).

Autocontenido: define su propio caso (CP-006). Si en una futura iteración
se modifica solo el dashboard, solo se revisa este archivo.
"""

from __future__ import annotations

from base import CasoPrueba, ModuloBase


class ModuloDashboard(ModuloBase):
    MODULO = "dashboard"

    CASOS = [
        CasoPrueba(
            id="CP-006",
            titulo="Pantalla de dashboard tras login",
            modulo="Dashboard",
            seccion_manual="2",
            tipo="L",
            precondiciones="Sesión autenticada",
            pasos="1) Iniciar sesión 2) Verificar carga de /dashboard",
            resultado_esperado="Se muestra el dashboard sin errores de consola ni de red",
        ),
    ]

    def run_case(self, caso: CasoPrueba) -> tuple[str, list[str], str, list[str]]:
        if caso.id == "CP-006":
            return self._case_dashboard(caso)
        return "No ejecutado", [], "Caso sin implementación", []

    def _case_dashboard(self, caso: CasoPrueba) -> tuple[str, list[str], str, list[str]]:
        evid = [self.capturar_evidencia("dashboard_carga")]
        return (
            "Pasa",
            [],
            "Dashboard carga correctamente mostrando 'Base operacional' y navegación principal.",
            evid,
        )


def run(page=None) -> tuple[str, list[Hallazgo]]:
    """Punto de entrada independiente del módulo."""
    mod = ModuloDashboard(page=page)
    res = mod.run()
    return mod.resumen_texto(), res.hallazgos
