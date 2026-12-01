# IT-11 — Revisión de las correcciones informadas por el desarrollador (build index-CWtV5LlP)

| Campo | Valor |
|---|---|
| Fecha | 2026-12-01, 10:11 a 10:30 (hora de Chile) |
| Aplicación | https://proud-river-0dbcd9e0f.5.azurestaticapps.net (Azure Static Web Apps, QA) |
| Versión | build `index-CWtV5LlP`, publicado el 01/12/2026 a las 10:09 (hora de Chile). Reemplaza a `index-Cs20SF_c` (08:51, revisado en IT-10) |
| Perfiles | Doctor y Facilitador (cuentas de prueba). Los inicios de sesión los hizo el tester |
| Modo | Lectura y escritura. Escrituras con datos «PRUEBA QA IT-11», borradas o restauradas en la misma prueba. El navegador cortaba cualquier escritura a `dsaludprod.azure-api.net/medfull/v2` (producción): 0 intentos |
| Herramientas | Suite de Playwright Test (57 pruebas), revisión del código publicado (bundle y 34 archivos diferidos) y Playwright MCP para escrituras y HTTP |

## 1. Por qué

A las 10:04 el desarrollador informó como corregidos HAL-028, 031, 036, 038, 039, 040, 043, 044, 045 y 048. A esa hora seguía publicado el build de las 08:51, sin esos cambios. A las 10:09 se publicó `index-CWtV5LlP` y se revisó todo de nuevo, con énfasis en esa lista.

## 2. Resultado de la lista del desarrollador

| Hallazgo | Informado | Resultado | Qué se vio |
|---|---|---|---|
| HAL-043 | Corregido | **Corregido** | Teleconsulta se guarda sin institución (POST 200). Bloque de prueba borrado |
| HAL-044 | Corregido | **Corregido** | Ahora dice «Configura los precios de consulta antes de agregar disponibilidad.» |
| HAL-040 | Corregido | **Corregido** | Prueba CP-042 pasa; queda 1 `console.log` en el código (antes 7) |
| HAL-045 | Corregido | Cambio parcial | Al **agregar** ya rechaza el término anterior al inicio. Al **editar** sigue el PATCH 204 con aviso de éxito y sin cambios |
| HAL-031 | Corregido | Cambio parcial | Tipos de consulta ya coincide. Precios: pestaña «Precios de consulta» y encabezado «Precios consulta» |
| HAL-038 | Corregido | Corregido en el código, sin comprobar | «Ver ficha clínica» ya no abre una pestaña nueva. No hay horas agendadas para probarlo en pantalla |
| HAL-039 | Corregido | No probado | Sin horas agendadas. En el código el error ahora muestra un aviso, pero se vuelve a lanzar |
| HAL-036 | Corregido | Persiste | El reCAPTCHA sigue diciendo que el dominio no es válido para la clave (igual que IT-10) |
| HAL-028 | Corregido | Persiste | El código de Disponibilidad sigue mostrando al facilitador «Selecciona un médico para ver sus pacientes.» |
| HAL-048 | Corregido | — | Ya estaba Descartado desde IT-08 (se registró mal en IT-07) |

Además se corrigió **HAL-023**, que no estaba en la lista: la primera carga de Disponibilidad pide el rango desde la medianoche de Chile (`2026-11-30T03:00:00.000Z`) y ahora aparece el bloque del lunes de madrugada que antes quedaba fuera.

## 3. Resumen

| Resultado | Cantidad | Hallazgos |
|---|---|---|
| Corregido (pasa a Verificado) | 4 | HAL-023, HAL-040, HAL-043 y HAL-044 |
| Cambio parcial | 2 | HAL-031 y HAL-045 |
| Corregido en el código, sin comprobar en pantalla | 1 | HAL-038 |
| Persiste | 20 | HAL-011, 013, 014, 018, 020, 022, 024, 026, 028, 032, 033, 034, 035, 036, 037, 041, 042, 046, 047 y 049 |
| No probado | 3 | HAL-019, 029 y 039 |

Quedan **26 hallazgos activos** (antes 30). Ninguno es Bloqueante ni Crítico. **Seguridad: ninguno cambió.** Siguen abiertos HAL-032, 033, 034, 035, 036, 037, 041, 042, 046 y 047; el servidor de identidad, la API y los encabezados del sitio responden igual que en IT-10.

## 4. Pruebas con escritura

Detalle de las 12 peticiones en `EV-IT11-ESCRITURAS-01_registro.txt`. Estado final verificado: sin bloques el 09/12 ni el 10/12, sin formularios ni grupos «PRUEBA QA», `CreatedAt` y la preferencia de sonido con sus valores originales.

Observaciones nuevas (no se registran como hallazgos): los selectores de hora ahora van cada 15 minutos, y al reabrir «Agregar Disponibilidad» quedan precargadas las horas de la vez anterior aunque se haya cancelado.

## 5. Resultado de la suite

57 pruebas: **34 pasan, 15 fallan y 8 se omiten** (IT-10: 33, 16 y 8). Pasan ahora `[HAL-023]` y `CP-042 [HAL-040]`; `[HAL-036]` sigue fallando con la comprobación agregada en IT-10, y `[HAL-031]` falla solo por Precios. La captura de Información personal salió tapada con la máscara corregida en IT-10. Detalle en `EV-IT11-SUITE-01_resultados.txt`.

La suite no cubre las escrituras (es de solo lectura): HAL-043, HAL-044 y HAL-045 se comprobaron a mano (sección 4).

## 6. No probado y por qué

| Hallazgos | Motivo |
|---|---|
| HAL-019, HAL-039 (y HAL-038 en pantalla) | No hay horas agendadas en la semana actual |
| HAL-029 | La lista de médicos del facilitador queda tapada en la evidencia |

## 7. Para el desarrollador

1. **HAL-045:** aplicar en «Editar disponibilidad» la misma validación que ya tiene «Agregar» (y que el backend no responda 204 sin cambios).
2. **HAL-031:** dejar igual la pestaña y el encabezado de Precios («Precios de consulta» en ambos, o «Precios consulta» en ambos).
3. **HAL-028:** el cambio no está en el build publicado; en Disponibilidad el facilitador sigue viendo el texto de pacientes.
4. **HAL-036:** falta autorizar `proud-river-0dbcd9e0f.5.azurestaticapps.net` en la clave de reCAPTCHA.
5. **HAL-038 y HAL-039:** se confirmarán cuando haya una hora agendada en la semana.
