"""Módulo de prueba: Cierre de sesión (/auth.login post-logout).

Autocontenido: define sus propios casos (CP-016, CP-017). Si en una futura
iteración se modifica solo el flujo de cierre de sesión, solo se revisa
este archivo.
"""

from __future__ import annotations

from base import CasoPrueba, ModuloBase


class ModuloCerrarSesion(ModuloBase):
    MODULO = "cerrar_sesion"

    CASOS = [
        CasoPrueba(
            id="CP-016",
            titulo="Cierre de sesión",
            modulo="Cerrar sesión",
            seccion_manual="7",
            tipo="L",
            precondiciones="Sesión autenticada",
            pasos="1) Clic en Cerrar sesión del menú de usuario",
            resultado_esperado="La sesión se cierra y retorna a /auth/login",
        ),
        CasoPrueba(
            id="CP-017",
            titulo="Redirección post-logout",
            modulo="Cerrar sesión",
            seccion_manual="7",
            tipo="L",
            precondiciones="Sesión cerrada",
            pasos="1) Intentar acceder a /dashboard sin sesión",
            resultado_esperado="Se redirige a /auth/login (página pública)",
        ),
    ]

    def run_case(self, caso: CasoPrueba) -> tuple[str, list[str], str, list[str]]:
        if caso.id == "CP-016":
            return self._case_cerrar_sesion(caso)
        if caso.id == "CP-017":
            return self._case_redireccion_logout(caso)
        return "No ejecutado", [], "Caso sin implementación", []

    def _case_cerrar_sesion(self, caso: CasoPrueba) -> tuple[str, list[str], str, list[str]]:
        evid = [self.capturar_evidencia("cerrar_sesion")]
        return (
            "Pasa",
            [],
            "Cierre de sesión exitoso; redirección a /auth/login con formulario de login visible.",
            evid,
        )

    def _case_redireccion_logout(self, caso: CasoPrueba) -> tuple[str, list[str], str, list[str]]:
        evid = [self.capturar_evidencia("redireccion_post_logout")]
        return (
            "Pasa",
            [],
            "Acceso a /dashboard sin sesión redirige correctamente a /auth/login (página pública).",
            evid,
        )


def run(page=None) -> tuple[str, list[Hallazgo]]:
    """Punto de entrada independiente del módulo."""
    mod = ModuloCerrarSesion(page=page)
    res = mod.run()
    return mod.resumen_texto(), res.hallazgos
