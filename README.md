# plataforma_testing_MedFull.v3 — Plataforma de Testing de MedFull.v2

Panel de resultados del testing de **Medfull Profesionales (MedFull.v2)** en QA (`proud-river`, Azure Static Web Apps), con el Informe Final embebido. Esta carpeta es el proyecto completo: al comprimirla se lleva todo lo necesario para abrir el panel, repetir las pruebas o subirla a GitHub.

**Abrir el panel:** doble clic en `index.html`. No requiere instalación ni servidor. Abre en Hallazgos, con lo que requiere atención arriba.

## Panel en línea

El panel se publica con GitHub Pages en https://marcoandresrivas.github.io/plataforma_testing_MedFull.v3/ y se actualiza solo cada vez que se sube una iteración nueva a `main`. Los datos son de prueba.

## Estado actual

| Indicador | Valor |
|-----------|-------|
| Iteraciones | 9 (`IT-01` 18/11, `IT-02` 20/11, `IT-03` y `IT-04` 24/11, `IT-05` a `IT-07` 27/11, `IT-08` e `IT-09` 30/11/2026) |
| Ambiente | Azure Static Web Apps (QA) · build `index-C8kCgWpM` · backends de `dsaludprod` |
| Casos de prueba | 50 (CP-001 a CP-050), perfiles Doctor, Facilitador y sin sesión; desde IT-07 también casos con escritura (tipo E) |
| Hallazgos | 47 registrados: 30 abiertos (sin críticos: HAL-041 bajó a Normal en IT-08 por decisión del responsable del testing, impacto por confirmar), 12 verificados y 5 descartados (HAL-004; HAL-048, mal registrado en IT-07; HAL-010, HAL-012 y HAL-025 aceptados por el equipo sin corregir) |
| Controles de seguridad | 21 de la [Guía de seguridad](docs/GUIA_SEGURIDAD_DESARROLLO.md): 2 verificados, 9 con hallazgo y 10 pendientes de verificación (`03_TESTING/datos/controles.csv`, sección 10 del Informe Final) |
| Suite automática | 57 pruebas de Playwright (`03_TESTING/pruebas`) |
| Evidencias | Capturas y registros en `03_TESTING/evidencias/` |

## Estructura

```text
plataforma_testing_MedFull.v3/
├── index.html · manual.html · registrador.html   Panel (portada: Hallazgos), manual de uso y registrador de rondas
├── css/ · js/                                    Estilos y código del panel (js/datos.js se genera)
├── herramientas/                                 Scripts: actualizar_panel, resumir_pruebas, generar_para_desarrollo, revisar_secretos
├── 01_MANUAL_USUARIO/                            Manual de usuario del producto (borrador recibido)
├── 02_BITACORA/                                  Avances por día
├── 03_TESTING/
│   ├── datos/          CSV fuente única: casos, ejecución, hallazgos, iteraciones, controles y pruebas
│   ├── evidencias/     Capturas y registros EV-ITxx-… (el panel los muestra desde aquí)
│   ├── iteraciones/    Informe de cada iteración (IT-01 … IT-09)
│   └── pruebas/        Suite de Playwright por módulo (ver pruebas/LEEME.md)
├── 04_PARA_DESARROLLO/                           Lo que se comparte con el equipo que corrige (ver su LEEME)
├── PLATAFORMA.md                                 Reglas del panel: columnas, validaciones, cálculos
├── PRODUCT.md                                    Contexto de producto para Impeccable (diseño del panel)
├── README.md · SECURITY.md · .gitignore · .githooks/
```

Lo que ya no se usa (panel v2, informes PDF anteriores, el paquete PWA_LOGIN y los scripts de Python antiguos) quedó fuera, en `PROYECTOS/plataforma_testing_MedFull_archivo`, y en el historial de git.

## Flujo de cada iteración

Todos los comandos en **PowerShell**, en la carpeta raíz del proyecto, salvo que se indique otra.

1. **Correr la suite** (en `03_TESTING\pruebas`): `powershell -ExecutionPolicy Bypass -File .\ejecutar_pruebas.ps1 -Iteracion IT-10`. La primera vez de cada perfil pide ingresar con la cuenta de prueba.
2. **Registrar** la iteración en `03_TESTING/datos` (a mano o con `registrador.html`) y escribir su informe en `03_TESTING/iteraciones/`.
3. **Resumir las pruebas** para la ficha de cada hallazgo: `python herramientas/resumir_pruebas.py --iteracion IT-10 03_TESTING/pruebas/resultados/resultados.json`
4. **Actualizar el panel:** `python herramientas/actualizar_panel.py --revisar` y luego `python herramientas/actualizar_panel.py`. Rechaza hallazgos graves o de seguridad sin verificación, fundamento, quién corrige o evidencia.
5. **Actualizar lo de desarrollo:** `python herramientas/generar_para_desarrollo.py` (reescribe `04_PARA_DESARROLLO/HALLAZGOS_ABIERTOS.md`).
6. **Revisar secretos y subir:** `python herramientas/revisar_secretos.py`, luego un commit por iteración (`IT-10: …`) y `git push`. El gancho `.githooks/pre-commit` repite la revisión en cada commit (actívalo una vez por clon: `git config core.hooksPath .githooks`).

## Iteraciones

| ID | Fecha | Alcance | Informe |
|----|-------|---------|---------|
| IT-01 | 18/11/2026 | Recorrido de rutas: login, dashboard, perfil, preferencias, equipo médico, ingresos, calendario, tipos de consulta, precios consulta, formularios, cerrar sesión (ambos perfiles: Facilitador y Doctor) | `03_TESTING/iteraciones/IT-01_2026-11-18_recorrido_rutas_pwa.md` |
| IT-02 | 20/11/2026 | Reprueba del recorrido de rutas | `03_TESTING/iteraciones/IT-02_2026-11-20_recorrido_rutas_pwa.md` |
| IT-03 | 24/11/2026 | Disponibilidad, dashboard del médico y suite automática | `03_TESTING/iteraciones/IT-03_2026-11-24_regresion_disponibilidad_dashboard.md` |
| IT-04 | 24/11/2026 | Títulos de página, servicios duplicados y perfil Facilitador | `03_TESTING/iteraciones/IT-04_2026-11-24_titulos_servicios_y_facilitador.md` |
| IT-05 | 27/11/2026 | Controles de la Guía de seguridad (encabezados, CORS, recuperación de contraseña, sesión) | `03_TESTING/iteraciones/IT-05_2026-11-27_controles_seguridad.md` |
| IT-06 | 27/11/2026 | Regresión completa con la suite actualizada (51 pruebas), Ficha clínica y perfil Facilitador | `03_TESTING/iteraciones/IT-06_2026-11-27_regresion_completa_y_ficha_clinica.md` |
| IT-07 | 27/11/2026 | Primera ronda con escritura: Formularios, Recetas, Exámenes, Disponibilidad, Preferencias, API de usuarios y registro de usuario | `03_TESTING/iteraciones/IT-07_2026-11-27_escrituras_con_datos_de_prueba.md` |
| IT-08 | 30/11/2026 | Revisión de avances sobre el mismo build: suite de 57 pruebas, servidor de identidad, HAL-041 a Normal y HAL-048 descartado | `03_TESTING/iteraciones/IT-08_2026-11-30_revision_de_avances.md` |
| IT-09 | 30/11/2026 | Reprueba con escritura de HAL-042 a HAL-045 y HAL-049 (los 5 persisten) | `03_TESTING/iteraciones/IT-09_2026-11-30_reprueba_con_escritura.md` |

## Datos sensibles

Nunca registrar credenciales, RUT, nombres, correos ni teléfonos de personas reales (Ley 21.719). Las credenciales de prueba se mantienen fuera del repositorio. Las reglas completas están en [SECURITY.md](SECURITY.md).
