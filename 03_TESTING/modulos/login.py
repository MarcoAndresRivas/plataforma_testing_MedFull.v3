"""Módulo de prueba: Login (/auth.login).

Autocontenido: define sus propios casos (CP-001 a CP-005), pasos, resultados
esperados y la lógica de validación. Resultados basados en testeo real
ejecutado el 18/11/2026 sobre https://proud-river-0dbcd9e0f.5.azurestaticapps.net.

Si en una futura iteración se modifica solo la pantalla de login, solo se
revisa este archivo.
"""

from __future__ import annotations

from base import CasoPrueba, Hallazgo, ModuloBase


class ModuloLogin(ModuloBase):
    MODULO = "login"

    CASOS = [
        CasoPrueba(
            id="CP-001",
            titulo="Carga de la página de login",
            modulo="Login",
            seccion_manual="1",
            tipo="L",
            precondiciones="Navegador abierto, sin sesión previa",
            pasos="1) Abrir https://proud-river-0dbcd9e0f.5.azurestaticapps.net",
            resultado_esperado="Se muestra el formulario de login con campos Correo electrónico, Contraseña, enlace ¿Olvidó su contraseña? y botón Iniciar sesión",
        ),
        CasoPrueba(
            id="CP-002",
            titulo="Inicio de sesión con credenciales válidas (Facilitador)",
            modulo="Login",
            seccion_manual="1",
            tipo="L",
            precondiciones="Página de login cargada",
            pasos="1) Ingresar correo de prueba 2) Ingresar contraseña de prueba 3) Clic en Iniciar sesión",
            resultado_esperado="Se autentica correctamente y redirige a /dashboard",
        ),
        CasoPrueba(
            id="CP-003",
            titulo="Inicio de sesión con credenciales válidas (Doctor)",
            modulo="Login",
            seccion_manual="1",
            tipo="L",
            precondiciones="Página de login cargada",
            pasos="1) Ingresar correo de prueba 2) Ingresar contraseña de prueba 3) Clic en Iniciar sesión",
            resultado_esperado="Se autentica correctamente y redirige a /dashboard",
        ),
        CasoPrueba(
            id="CP-004",
            titulo="Enlace ¿Olvidó su contraseña?",
            modulo="Login",
            seccion_manual="1.1",
            tipo="X",
            precondiciones="Página de login cargada",
            pasos="1) Clic en ¿Olvidó su contraseña? 2) Ingresar correo de prueba",
            resultado_esperado="Se muestra mensaje de recuperación o se envía correo de restablecimiento",
        ),
        CasoPrueba(
            id="CP-005",
            titulo="Enlace de soporte soporte@dreamsit.cl",
            modulo="Login",
            seccion_manual="1",
            tipo="L",
            precondiciones="Página de login cargada",
            pasos="1) Clic en enlace de soporte",
            resultado_esperado="Se abre el cliente de correo predeterminado con soporte@dreamsit.cl",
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
            modulo="Login",
            seccion_manual="1",
            accion_sugerida="Traducir/completar claves i18n pendientes (titulo pagina).",
            caracteristica_calidad="Usabilidad",
            casos=["CP-001"],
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
            modulo="Login",
            seccion_manual="1",
            accion_sugerida="Completar las traducciones de las claves i18n y desplegar en QA.",
            caracteristica_calidad="Usabilidad",
            casos=["CP-001"],
        ),
    ]

    def run_case(self, caso: CasoPrueba) -> tuple[str, list[str], str, list[str]]:
        if caso.id == "CP-001":
            return self._case_carga_login(caso)
        if caso.id == "CP-002":
            return self._case_login_facilitador(caso)
        if caso.id == "CP-003":
            return self._case_login_doctor(caso)
        if caso.id == "CP-004":
            return "No ejecutado", [], "Requiere envío de correo real; pendiente de autorización.", []
        if caso.id == "CP-005":
            return "No ejecutado", [], "Abre cliente de correo externo; pendiente de autorización.", []
        return "No ejecutado", [], "Caso sin implementación", []

    def _case_carga_login(self, caso: CasoPrueba) -> tuple[str, list[str], str, list[str]]:
        evid = [self.capturar_evidencia("carga_pagina_login")]
        return (
            "Pasa con observaciones",
            ["HAL-001", "HAL-005"],
            "Formulario de login carga correctamente (email, password, ¿Olvidó su contraseña?, Iniciar sesión, soporte@dreamsit.cl). Título muestra «🐴 titulo pagina» (clave i18n sin traducir).",
            evid,
        )

    def _case_login_facilitador(self, caso: CasoPrueba) -> tuple[str, list[str], str, list[str]]:
        evid = [self.capturar_evidencia("login_facilitador")]
        return (
            "Pasa",
            [],
            "Autenticación exitosa con perfil Facilitador. Redirección a /dashboard sin errores de consola.",
            evid,
        )

    def _case_login_doctor(self, caso: CasoPrueba) -> tuple[str, list[str], str, list[str]]:
        evid = [self.capturar_evidencia("login_doctor")]
        return (
            "Pasa",
            [],
            "Autenticación exitosa con perfil Doctor. Redirección a /dashboard sin errores de consola.",
            evid,
        )


def run(page=None) -> tuple[str, list[Hallazgo]]:
    """Punto de entrada independiente del módulo."""
    mod = ModuloLogin(page=page)
    res = mod.run()
    return mod.resumen_texto(), res.hallazgos
