# IT-09 — Reprueba con escritura de HAL-042, HAL-043, HAL-044, HAL-045 y HAL-049

| Campo | Valor |
|---|---|
| Fecha | 2026-11-30, 11:57 a 12:02 (hora de Chile) |
| Aplicación | https://proud-river-0dbcd9e0f.5.azurestaticapps.net (Azure Static Web Apps, QA) |
| Versión | build `index-C8kCgWpM` (sin cambios desde el 26/11) |
| Perfil | Doctor (cuenta de prueba; el tester inició la sesión) |
| Modo | Lectura y escritura con datos «PRUEBA QA IT-09», borrados o restaurados en la misma prueba |
| Salvaguarda | El navegador cortaba cualquier escritura a `dsaludprod.azure-api.net/medfull/v2` (producción): 0 intentos |
| Herramienta | Playwright MCP (navegador de pruebas del tester) |

## 1. Por qué

IT-08 fue de solo lectura y dejó sin probar los 5 hallazgos que necesitan escribir datos. Esta ronda los cierra con la misma autorización de IT-07: escrituras con cuentas de prueba, aunque queden en el ambiente compartido con producción, siempre marcadas y limpiadas.

## 2. Resultado

| Hallazgo | Resultado | Qué se vio |
|---|---|---|
| HAL-042 | Persiste | `PATCH /admin/v2/api/Users/{id}` sigue aceptando `/CreatedAt`: cambió a 1999-12-31 y se restauró |
| HAL-043 | Persiste | Con Teleconsulta la institución queda vacía y deshabilitada; Guardar no envía nada ni avisa |
| HAL-044 | Persiste | Clínica Biobío sin precios: el backend explica el motivo (400) y la interfaz solo dice «No se pudo crear Disponibilidad. Intenta nuevamente.» |
| HAL-045 | Persiste | Término 21:00 con inicio 22:00: PATCH 204, la interfaz informa éxito y el bloque no cambia; el selector no filtra horas |
| HAL-049 | Persiste | Avisos en minúscula, sin aviso al crear un grupo de Exámenes, burbuja del navegador con nombre vacío, `confirm()` nativo en Exámenes y diálogo propio en Formularios y Disponibilidad |

Casos: CP-043 y CP-045 pasan con observaciones; CP-046, CP-047 y CP-049 fallan. CP-044 (Recetas) y CP-048 (Preferencias) no se repitieron.

## 3. Limpieza

Estado final verificado: el 07/12 sin bloques, sin formularios ni grupos «PRUEBA QA IT-09», `CreatedAt` y la preferencia de sonido con sus valores originales. Detalle de las 12 peticiones en `EV-IT09-ESCRITURAS-01_registro.txt`.

## 4. Observación sobre el registro

En el primer ciclo de Formularios el script no alcanzó a registrar el diálogo de confirmación antes de que el formulario quedara eliminado. Se repitió con un segundo formulario y el diálogo «Eliminar formulario» apareció como siempre, así que no se registra como hallazgo.
