# IT-07 — Primera ronda con escritura (datos de prueba)

| Campo | Valor |
|---|---|
| Fecha | 2026-11-27, de 10:50 a 11:10 (hora de Chile) |
| Aplicación | https://proud-river-0dbcd9e0f.5.azurestaticapps.net (QA) con los backends de `dsaludprod` |
| Versión | build `index-C8kCgWpM` |
| Perfil | Cuenta de prueba del médico. Intento de usuario de prueba nuevo en el servidor de identidad. |
| Modo | Lectura y escritura |
| Autorización | El tester autorizó escribir con cuentas de prueba aunque quede registrado en producción («si llega a quedar registrado en producción tienes mi aprobación», 27/11/2026) |
| Herramientas | Playwright MCP (navegador de pruebas) |

## 1. Reglas aplicadas en cada escritura

1. Solo la cuenta de prueba del médico; nada sobre pacientes.
2. Todo lo creado lleva «PRUEBA QA IT-07» y se borra en la misma prueba.
3. El navegador corta cualquier escritura a `dsaludprod.azure-api.net/medfull/v2` (producción). En IT-07 no se cortó ninguna: no hubo escrituras hacia ese backend.
4. Cada escritura queda en `EV-IT07-ESCRITURAS-01_registro.txt`: método, endpoint, estado, efecto y limpieza.
5. Las capturas tapan los datos personales. Tres capturas de Formularios se taparon a mano porque el panel de la Agenda seguía visible (HAL-020).

Dónde escribe cada pantalla:

| Pantalla | Backend |
|---|---|
| Formularios, Recetas y Exámenes predeterminados | `medfull-test-cus` (prueba) |
| Disponibilidad, Preferencias y usuario | `admin/v2`, sin versión de prueba: la base es compartida con producción |

## 2. Resultados

| Caso | Resultado | Hallazgos |
|---|---|---|
| CP-043 Formulario de atención: crear, editar y eliminar | Pasa con observaciones | HAL-020, HAL-049 |
| CP-044 Recetas predeterminadas: crear y eliminar grupo | Pasa con observaciones | HAL-048, HAL-049 |
| CP-045 Exámenes predeterminados: crear y eliminar grupo | Pasa con observaciones | HAL-048, HAL-049 |
| CP-046 Disponibilidad: crear, editar y eliminar | Falla | HAL-043, HAL-044 |
| CP-047 Disponibilidad: término anterior al inicio | Falla | HAL-045 |
| CP-048 Preferencias: cambiar y revertir | Pasa con observaciones | HAL-049 |
| CP-049 API de usuarios: campos protegidos | Falla | HAL-042 |
| CP-050 Registro de usuario de prueba | Falla | HAL-046, HAL-047 |
| CP-041 Atención médica | No ejecutado | — |

**Estado final verificado:** no quedó ningún formulario, grupo ni bloque «PRUEBA QA IT-07». La preferencia y `CreatedAt` tienen sus valores originales.

## 3. Hallazgos nuevos

| ID | Severidad | Hallazgo |
|---|---|---|
| HAL-041 | **Crítica** | El código público del frontend trae el `identityClientSecret` (y el servidor acepta `client_credentials` y `password`) |
| HAL-042 | Normal | La API de usuarios acepta cambiar campos de auditoría (`CreatedAt` cambiado y restaurado) |
| HAL-043 | Normal | No se puede crear disponibilidad de Teleconsulta: Guardar no hace nada ni avisa |
| HAL-044 | Menor | Sin precios configurados, crear disponibilidad muestra un error genérico |
| HAL-045 | Menor | Editar con término anterior al inicio informa éxito sin guardar |
| HAL-046 | Normal | El registro público del servidor de identidad está roto (415) y su API está abierta (500) |
| HAL-047 | Normal | El servidor de identidad no tiene HSTS, CSP ni X-Frame-Options; librerías de 2018; flujos `implicit` y `password` |
| HAL-048 | Menor | Botones de Recetas y Exámenes sin nombre accesible |
| HAL-049 | Trivial | Avisos y confirmaciones inconsistentes en Configuración |

HAL-020 también se ve en el editor de formularios (el panel de la Agenda sigue visible). IT-07 no fue una ronda de regresión, así que no se registra como reprueba.

## 4. Por qué no hay paciente de prueba (CP-041)

- La app de Profesionales no crea pacientes ni horas. Sus únicas escrituras sobre horas son Reschedule, CancelForMedic y la atención; se revisó el código publicado.
- Los pacientes se registran y agendan en la app móvil Medfull, que es de producción.
- La dirección configurada como frontend (`staging.medfull.com`) no resuelve.
- El registro web del servidor de identidad responde 415 (CP-050). El tester decidió dejarlo registrado y seguir.

## 5. Controles de seguridad actualizados

| Control | Cambio |
|---|---|
| SEG-1.3 y SEG-1.4 | Pasan de «Pendiente» a «Hallazgo» (HAL-042) |
| SEG-4.1 | Pasa a «Hallazgo»: el servidor de identidad no entrega HSTS (HAL-047) |
| SEG-1.5 | Sigue pendiente, pero ya se sabe que la función existe (Preferencias → Cambiar contraseña) |
| SEG-2.4, SEG-3.3, SEG-4.2 y SEG-5.1 | Suman lo observado |

## 6. Evidencias

25 archivos `EV-IT07-*`:
- 23 capturas de Formularios, Recetas, Exámenes, Disponibilidad, Preferencias y el registro de identidad.
- `EV-IT07-ESCRITURAS-01_registro.txt`: las 19 escrituras.
- `EV-IT07-IDENTIDAD-03_registro_diagnostico.txt`.
