"""Clase base y utilidades compartidas para los módulos de prueba de PWA_LOGIN.

Cada módulo de prueba (login.py, dashboard.py, etc.) importa de este archivo y
es autocontenido: define sus propios casos, pasos, resultados esperados y
hallazgos. Si en una futura iteración se modifica solo una pantalla (p. ej.
el login), solo se revisa el módulo correspondiente; los demás no se tocan.

Estándares: IEEE 1012 (V&V), IEEE 1008 (pruebas por unidad/módulo),
ISO/IEC/IEEE 29119-3, ISO/IEC 25010, Ley 21.719 (Chile).
"""

from __future__ import annotations

from dataclasses import dataclass, field
from datetime import datetime
from pathlib import Path
from typing import Any


BASE_URL = "https://proud-river-0dbcd9e0f.5.azurestaticapps.net"
SISTEMA = "PWA Login Portal"
ITERACION = "IT-01"


@dataclass
class CasoPrueba:
    """Un caso de prueba individual dentro de un módulo."""

    id: str
    titulo: str
    modulo: str
    seccion_manual: str
    tipo: str  # L = lectura, E = escritura, X = efecto externo
    precondiciones: str
    pasos: str
    resultado_esperado: str
    id_anterior: str = ""

    # Resultado de ejecución (se rellena al correr)
    resultado: str = "No ejecutado"
    hallazgos: list[str] = field(default_factory=list)
    evidencias: list[str] = field(default_factory=list)
    nota: str = ""
    ejecutado_en: str = ""


@dataclass
class Hallazgo:
    """Un hallazgo (defecto, documentación u observación) de un módulo."""

    id: str
    titulo: str
    descripcion: str
    tipo: str  # Defecto, Documentacion, Observacion
    severidad: str  # Bloqueante, Critica, Normal, Menor, Trivial
    prioridad: str = ""
    estado: str = "Abierto"
    nota_estado: str = ""
    modulo: str = ""
    seccion_manual: str = ""
    accion_sugerida: str = ""
    caracteristica_calidad: str = ""
    detectado_en: str = ITERACION
    casos: list[str] = field(default_factory=list)
    evidencias: list[str] = field(default_factory=list)
    id_anterior: str = ""


@dataclass
class ResultadoModulo:
    """Resultado agregado de la ejecución de un módulo."""

    modulo: str
    total_casos: int = 0
    pasan: int = 0
    pasan_obs: int = 0
    parcial: int = 0
    fallan: int = 0
    bloqueados: int = 0
    no_ejecutados: int = 0
    fuera_alcance: int = 0
    hallazgos: list[Hallazgo] = field(default_factory=list)
    casos: list[CasoPrueba] = field(default_factory=list)

    @property
    def tasa_exito(self) -> float:
        if self.total_casos == 0:
            return 0.0
        return round((self.pasan + self.pasan_obs) / self.total_casos * 100, 1)


def nombre_evidencia(iteracion: str, modulo: str, numero: int, descripcion: str, ext: str = "png") -> str:
    """Genera el nombre de archivo de evidencia siguiendo el estándar EV-ITNN-MODNN-NN_descripcion.ext."""
    slug = descripcion.lower().replace(" ", "_").replace("/", "_")[:40]
    return f"EV-{iteracion}-{modulo.upper()}-{numero:02d}_{slug}.{ext}"


def fecha_hora() -> str:
    return datetime.now().strftime("%Y-%m-%d %H:%M:%S")


class ModuloBase:
    """Clase base para todos los módulos de prueba.

    Un módulo concreto hereda de esta clase y define:
    - MODULO: nombre corto del módulo (login, dashboard, etc.)
    - CASOS: lista de CasoPrueba
    - HALLAZGOS: lista de Hallazgo (opcional, definidos de antemano)
    - run_case(caso): lógica de ejecución de un caso (retorna resultado, hallazgos, nota)
    """

    MODULO: str = "base"
    CASOS: list[CasoPrueba] = []
    HALLAZGOS: list[Hallazgo] = []

    def __init__(self, page=None):
        """page es el objeto de página del navegador (Playwright, Selenium, etc.)."""
        self.page = page
        self.evidencia_contador = 1

    def run(self) -> ResultadoModulo:
        """Ejecuta todos los casos del módulo y retorna el resultado agregado."""
        resultado = ResultadoModulo(modulo=self.MODULO)
        for caso in self.CASOS:
            res, hals, nota, evids = self.run_case(caso)
            caso.resultado = res
            caso.hallazgos = hals
            caso.evidencias = evids
            caso.nota = nota
            caso.ejecutado_en = fecha_hora()
            resultado.casos.append(caso)
            resultado.total_casos += 1

            if res == "Pasa":
                resultado.pasan += 1
            elif res == "Pasa con observaciones":
                resultado.pasan_obs += 1
            elif res == "Parcial":
                resultado.parcial += 1
            elif res == "Falla":
                resultado.fallan += 1
            elif res == "Bloqueado":
                resultado.bloqueados += 1
            elif res == "No ejecutado":
                resultado.no_ejecutados += 1
            elif res == "Fuera de alcance":
                resultado.fuera_alcance += 1

            for h_id in hals:
                h_obj = next((h for h in self.HALLAZGOS if h.id == h_id), None)
                if h_obj is not None and h_obj not in resultado.hallazgos:
                    resultado.hallazgos.append(h_obj)

        # Agregar hallazgos predefinidos del módulo que no se desprendieron de un caso
        for h in self.HALLAZGOS:
            if h not in resultado.hallazgos:
                resultado.hallazgos.append(h)

        return resultado

    def run_case(self, caso: CasoPrueba) -> tuple[str, list[str], str, list[str]]:
        """Ejecuta un caso individual. Debe ser sobrescrito por cada módulo."""
        return "No ejecutado", [], "Método run_case no implementado en el módulo", []

    def capturar_evidencia(self, descripcion: str) -> str:
        """Genera el nombre de archivo de evidencia para este módulo."""
        nombre = nombre_evidencia(ITERACION, self.MODULO, self.evidencia_contador, descripcion)
        self.evidencia_contador += 1
        return nombre

    def resumen_texto(self) -> str:
        r = self.run()
        lineas = [
            f"=== Módulo: {r.modulo.upper()} ===",
            f"Casos totales: {r.total_casos}",
            f"Pasan: {r.pasan} | Pasa con obs: {r.pasan_obs} | Parcial: {r.parcial}",
            f"Falla: {r.fallan} | Bloqueado: {r.bloqueados} | No ejecutado: {r.no_ejecutados} | Fuera de alcance: {r.fuera_alcance}",
            f"Tasa de éxito: {r.tasa_exito}%",
            f"Hallazgos: {len(r.hallazgos)}",
            "",
        ]
        for c in r.casos:
            lineas.append(f"  {c.id} [{c.resultado}] {c.titulo}")
        lineas.append("")
        for h in r.hallazgos:
            lineas.append(f"  {h.id} [{h.severidad}] {h.titulo} ({h.modulo})")
        return "\n".join(lineas)
