# IT-10 — Revisión de la versión nueva (build index-Cs20SF_c)

| Campo | Valor |
|---|---|
| Fecha | 2026-12-01, 09:12 a 10:02 (hora de Chile) |
| Aplicación | https://proud-river-0dbcd9e0f.5.azurestaticapps.net (Azure Static Web Apps, QA) |
| Versión | build `index-Cs20SF_c`, publicado el 01/12/2026 a las 08:51 (hora de Chile). Reemplaza a `index-C8kCgWpM` (26/11) |
| Perfiles | Doctor y Facilitador (cuentas de prueba). Los inicios de sesión los hizo el tester |
| Modo | Lectura y escritura. Escrituras con datos «PRUEBA QA IT-10», borradas o restauradas en la misma prueba. El navegador cortaba cualquier escritura a `dsaludprod.azure-api.net/medfull/v2` (producción): 0 intentos |
| Herramientas | Suite de Playwright Test (57 pruebas) y Playwright MCP para la revisión HTTP y las escrituras |

## 1. Resumen

El desarrollador publicó un build nuevo. El único cambio visible es en **Recuperar contraseña (HAL-036)**, y no alcanza a resolverlo: el reCAPTCHA ya tiene clave y la página ya no muestra el aviso de error, pero el widget dice que el dominio no es válido para esa clave. Los demás hallazgos siguen igual, incluidos los que se repasaron con el desarrollador el 30/11 (HAL-044 y HAL-020).

| Resultado | Cantidad | Hallazgos |
|---|---|---|
| Persiste | 24 | HAL-011, 013, 014, 018, 020, 022, 023, 024, 026, 031, 032, 033, 034, 035, 037, 040, 041, 042, 043, 044, 045, 046, 047 y 049 |
| Cambio parcial | 1 | HAL-036 |
| No probado | 5 | HAL-019, 028, 029, 038 y 039 |

Siguen 30 hallazgos activos. Ninguno es Bloqueante ni Crítico. Los de seguridad (HAL-032, 033, 034, 035, 036, 037, 041, 042, 046 y 047) siguen todos abiertos; lo que cambia es solo HAL-036. Los riesgos aceptados (HAL-010, HAL-012 y HAL-025) siguen omitidos en la suite.

## 2. Qué cambió en la versión

- `index.html` y el bundle principal tienen fecha del 01/12 a las 08:51. El bundle mide exactamente lo mismo que el anterior (1.286.757 bytes): el cambio es chico. Lo que sí cambió de comportamiento es la página de Recuperar contraseña, que se carga como un archivo aparte (`forgot-password-CuwkAvHo.js`); es probable que el bundle principal haya cambiado solo por el nombre de ese archivo. No se guardó el build anterior, así que no se puede comparar línea a línea.
- Sin cambios en el resto: el bundle sigue publicando `identityClientSecret`, tiene 7 `console.log`, mezcla `medfull/v2` (producción) con `medfull-test-cus`, e `index.html` conserva la meta de localhost. Detalle en `EV-IT10-SEGURIDAD-01_build_encabezados_identidad.txt`.

## 3. HAL-036: el reCAPTCHA sigue sin funcionar, por otro motivo

| | Hasta IT-08 | IT-10 |
|---|---|---|
| Clave de sitio | Vacía (`void 0`) | Configurada (40 caracteres; no se copia) |
| Aviso «No pudimos procesar tu solicitud» al abrir | Sí | No |
| Widget de reCAPTCHA | No se dibujaba | Se dibuja, pero dice «ERROR para el propietario del sitio: El dominio no es válido para la clave del sitio» |

Con ese error el CAPTCHA no se puede resolver, así que un usuario de QA no puede completar la recuperación. Falta agregar el dominio `proud-river-0dbcd9e0f.5.azurestaticapps.net` a la clave en la consola de reCAPTCHA (o usar una clave de QA que lo admita). Sigue pendiente confirmar que el backend valida el token: no se envió ninguna solicitud.

**La prueba automática dio un falso «pasa».** `[HAL-036]` solo comprobaba que no saliera el aviso y que el widget apareciera. Se agregó una comprobación del texto dentro del widget (`seguridad.spec.ts`) y se volvió a correr: ahora falla con el error de dominio, que es lo que se ve en pantalla (`EV-IT10-RECUPERACION-02_recaptcha_visible.png`).

## 4. Pruebas con escritura

Se repitió la ronda de IT-09 con el build nuevo (09:14 a 09:19). Detalle de las 11 peticiones en `EV-IT10-ESCRITURAS-01_registro.txt`.

| Hallazgo | Resultado | Qué se vio |
|---|---|---|
| HAL-042 | Persiste | `PATCH /admin/v2/api/Users/{id}` sigue aceptando `/CreatedAt`: cambió a 1999-12-31 y se restauró |
| HAL-043 | Persiste | Con Teleconsulta la institución queda vacía y deshabilitada; Guardar no envía nada ni avisa |
| HAL-044 | Persiste | Clínica Biobío sin precios: el backend responde 400 con el motivo y la interfaz solo dice «No se pudo crear Disponibilidad. Intenta nuevamente.» |
| HAL-045 | Persiste | Término 21:00 con inicio 22:00: PATCH 204, la interfaz informa éxito y el bloque no cambia; el selector de término ofrece las 48 horas sin filtrar |
| HAL-049 | Persiste | Avisos en minúscula, sin aviso al crear un grupo de Exámenes, burbuja del navegador con nombre vacío, `confirm()` nativo en Exámenes y diálogo propio en Formularios y Disponibilidad |

Estado final verificado: el 09/12 sin bloques, sin formularios ni grupos «PRUEBA QA IT-10», `CreatedAt` y la preferencia de sonido con sus valores originales.

Con la misma sesión, solo lectura: la tarjeta «Disponibilidad» del dashboard sigue mostrando el total de horas agendadas de producción (HAL-013, ahora con evidencia de dónde sale el número) y el panel lateral de Documentos y Alertas sigue siendo el de la Agenda cuando se abren por URL (HAL-020).

## 5. Resultado de la suite

Corrida completa: 57 pruebas, **33 pasan, 16 fallan y 8 se omiten**. Las 16 fallas son hallazgos abiertos. La diferencia con IT-08 es HAL-036, que pasó por la razón explicada en la sección 3; con la prueba ajustada vuelve a fallar. Se omiten los riesgos aceptados y las pruebas que necesitan horas agendadas (CP-021 detalle, HAL-017, CP-040, HAL-038, HAL-039). Detalle en `EV-IT10-SUITE-01_resultados.txt`.

## 6. Scripts actualizados

| Cambio | Archivo | Motivo |
|---|---|---|
| `[HAL-036]` también revisa el texto dentro del widget de reCAPTCHA | `modulos/publico/seguridad.spec.ts` | El widget se dibuja aunque la clave no admita el dominio; la prueba daba un falso «pasa» |
| Máscara de la cabecera de Información personal (foto y nombre juntos) | `modulos/doctor/configuracion.spec.ts` | La captura de la corrida completa volvió a dejar visible el nombre de la cuenta, como en IT-08. Se ubicó la estructura real en el ambiente, se corrigió la máscara y la captura subida es la de la re-corrida, con la cabecera completa tapada |

## 7. No probado y por qué

| Hallazgos | Motivo |
|---|---|
| HAL-019, HAL-038, HAL-039 | No hay horas agendadas en la semana actual |
| HAL-028, HAL-029 | La evidencia del facilitador ya tiene un médico elegido y la lista de médicos queda tapada |

## 8. Para el desarrollador

Lo más cercano a cerrarse es **HAL-036**: falta solo autorizar el dominio de QA en la clave de reCAPTCHA. Luego siguen los que ya tienen causa conocida y prueba para comprobar el arreglo: HAL-044 (mostrar el motivo del 400), HAL-020 (panel lateral) y HAL-045 (validar término antes de inicio). La lista completa, por rol y prioridad, está en `04_PARA_DESARROLLO/HALLAZGOS_ABIERTOS.md`.
