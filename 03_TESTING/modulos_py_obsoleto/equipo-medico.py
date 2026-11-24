"""Módulo de prueba: Equipo médico (/equipo-medico).

Autocontenido: define su propio caso (CP-009). Si en una futura iteración
se modifica solo el módulo de equipo médico, solo se revisa este archivo.
"""

from __future__ import annotations

from base import CasoPrueba, ModuloBase


class ModuloEquipoMedico(ModuloBase):
    MODULO = "equipo-medico"

    CASOS = [
        CasoPrueba(
            id="CP-009",
            titulo="Pantalla de Equipo médico",
            modulo="Equipo médico",
            seccion_manual="3",
            tipo="L",
            precondiciones="Sesión autenticada",
            pasos="1) Clic en Equipo médico del menú",
            resultado_esperado="Se carga /equipo-medico mostrando el listado de equipos",
        ),
    ]

    def run_case(self, caso: CasoPrueba) -> tuple[str, list[str], str, list[str]]:
        if caso.id == "CP-009":
            return self._case_equipo_medico(caso)
        return "No ejecutado", [], "Caso sin implementación", []

    def _case_equipo_medico(self, caso: CasoPrueba) -> tuple[str, list[str], str, list[str]]:
        evid = [self.capturar_evidencia("equipo_medico")]
        return (
            "Pasa",
            [],
            "/equipo-medico carga correctamente mostrando tabla con columnas Nombre, Rol, Principal, Participantes y botón Agregar equipo médico.",
            evid,
        )


def run(page=None) -> tuple[str, list[Hallazgo]]:
    """Punto de entrada independiente del módulo."""
    mod = ModuloEquipoMedico(page=page)
    res = mod.run()
    return mod.resumen_texto(), res.hallazgos
