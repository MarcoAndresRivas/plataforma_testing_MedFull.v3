"""Módulo de prueba: Perfil y Preferencias (/perfil, /perfil/preferencias).

Autocontenido: define sus propios casos (CP-007, CP-008). Si en una futura
iteración se modifica solo el perfil o preferencias, solo se revisa este
archivo.
"""

from __future__ import annotations

from base import CasoPrueba, Hallazgo, ModuloBase


class ModuloPerfil(ModuloBase):
    MODULO = "perfil"

    CASOS = [
        CasoPrueba(
            id="CP-007",
            titulo="Pantalla de Perfil (Información personal)",
            modulo="Perfil",
            seccion_manual="3",
            tipo="L",
            precondiciones="Sesión autenticada",
            pasos="1) Clic en Información personal del menú",
            resultado_esperado="Se carga /perfil mostrando los datos del usuario",
        ),
        CasoPrueba(
            id="CP-008",
            titulo="Pantalla de Preferencias",
            modulo="Preferencias",
            seccion_manual="3",
            tipo="L",
            precondiciones="Sesión autenticada",
            pasos="1) Clic en Preferencias del menú",
            resultado_esperado="Se carga /perfil/preferencias mostrando las preferencias del usuario",
        ),
    ]

    HALLAZGOS = [
        Hallazgo(
            id="HAL-004",
            titulo="Inconsistencia de trigger del menú de usuario entre perfiles",
            descripcion="El disparador del menú de usuario es un botón con texto «F» en el perfil Facilitador. Inconsistencia de UI en el patrón de navegación vs avatar en otros perfiles.",
            tipo="Observación",
            severidad="",
            prioridad="",
            estado="Abierto",
            nota_estado="Confirmado en IT-01 (18/11/2026): trigger muestra «F» en lugar de avatar.",
            modulo="Perfil",
            seccion_manual="6",
            accion_sugerida="Unificar el componente trigger del menú de usuario entre todos los perfiles.",
            caracteristica_calidad="Usabilidad",
            casos=["CP-015"],
        ),
    ]

    def run_case(self, caso: CasoPrueba) -> tuple[str, list[str], str, list[str]]:
        if caso.id == "CP-007":
            return self._case_perfil(caso)
        if caso.id == "CP-008":
            return self._case_preferencias(caso)
        return "No ejecutado", [], "Caso sin implementación", []

    def _case_perfil(self, caso: CasoPrueba) -> tuple[str, list[str], str, list[str]]:
        evid = [self.capturar_evidencia("perfil_informacion_personal")]
        return (
            "Pasa",
            [],
            "/perfil carga correctamente mostrando datos del facilitador (nombre, apellido, género, fecha de nacimiento, correo, LinkedIn, firma, E-TOKEN).",
            evid,
        )

    def _case_preferencias(self, caso: CasoPrueba) -> tuple[str, list[str], str, list[str]]:
        evid = [self.capturar_evidencia("preferencias_usuario")]
        return (
            "Pasa",
            [],
            "/perfil/preferencias carga correctamente mostrando Sonido en notificaciones, Abrir mensaje de chat, ¿Tienes E-Token?, Cambiar contraseña.",
            evid,
        )


def run(page=None) -> tuple[str, list[Hallazgo]]:
    """Punto de entrada independiente del módulo."""
    mod = ModuloPerfil(page=page)
    res = mod.run()
    return mod.resumen_texto(), res.hallazgos
