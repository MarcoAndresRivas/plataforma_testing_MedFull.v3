# IT-11 — Reprueba de todos los hallazgos (sin versión nueva publicada)

| Campo | Valor |
|---|---|
| Fecha | 2026-12-03, 08:55 a 09:20 (hora de Chile) |
| Aplicación | https://proud-river-0dbcd9e0f.5.azurestaticapps.net (Azure Static Web Apps, QA) |
| Versión | build `index-CWtV5LlP`, publicado el 01/12/2026 a las 10:09. **Sin cambios desde la IT-10** |
| Perfiles | Doctor y Facilitador (cuentas de prueba). Los inicios de sesión los hizo el tester |
| Modo | Lectura y escritura. Escrituras con datos «PRUEBA QA IT-11», borradas o restauradas en la misma prueba. El navegador cortaba cualquier escritura a `dsaludprod.azure-api.net/medfull/v2` (producción): 0 intentos |
| Herramientas | Suite de Playwright Test (61 pruebas), revisión HTTP y del código publicado, Playwright MCP para escrituras y la ficha clínica |

## 1. Resumen

El desarrollador informó el 03/12 como corregidos **HAL-014, HAL-018, HAL-032 y HAL-039**. Al revisar, el ambiente de QA sigue sirviendo el mismo build del 01/12 (`index-CWtV5LlP`, Last-Modified 01/12 13:09 UTC): **no hay una versión nueva publicada**, así que los cuatro siguen igual.

Lo único que cambió es **HAL-036**: el reCAPTCHA de Recuperar contraseña ya funciona. Es un cambio de configuración de la clave (consola de reCAPTCHA), que no requiere desplegar.

Se reprobaron **los 48 hallazgos**: 25 activos, 18 verificados y 5 descartados o aceptados.

| Resultado | Cantidad | Hallazgos |
|---|---|---|
| Corregido (pasa a Verificado) | 1 | HAL-036 |
| Persiste | 24 | HAL-011, 013, 014, 018, 020, 022, 024, 026, 028, 029, 031, 032, 033, 034, 035, 037, 039, 041, 042, 045, 046, 047, 049 y 050 |
| Siguen corregidos (regresión) | 18 | HAL-001, 005, 006, 007, 008, 009, 015, 016, 017, 019, 021, 023, 027, 030, 038, 040, 043 y 044 |
| Siguen descartados o aceptados | 5 | HAL-048 (no se reproduce); HAL-004, 010, 012 y 025 (riesgos aceptados, igual que antes) |
| Nuevo | 0 | — |

Quedan **24 hallazgos activos** (antes 25). Ninguno es Bloqueante ni Crítico.

## 2. Los cuatro informados como corregidos

| Hallazgo | Qué se revisó | Resultado |
|---|---|---|
| HAL-014 | Dashboard del médico | Persiste: sigue «Últimas Agendadas: Sin agendas próximas». El texto está en el código publicado. Prueba `[HAL-014]` falla |
| HAL-018 | Disponibilidad, vista Semana | Persiste: la primera fila (hora 0) sigue sin etiqueta y la escala empieza en 1:00 (`EV-IT11-DISPONIBILIDAD-05_escala_semana.png`) |
| HAL-032 | Encabezados y HTML del sitio | Persiste: sin Content-Security-Policy (ni Report-Only, ni `<meta>`) y sin X-Frame-Options. Prueba `[HAL-032]` falla |
| HAL-039 | Ficha clínica abierta desde una hora del 26/11 | Persiste: `GET Forms/Type/5/User/{id}/Default` sigue respondiendo 404 y la consola muestra `AxiosError: Request failed with status code 404`, sin aviso en pantalla. Prueba `[HAL-039]` falla |

Si el desarrollador publicó los cambios en otro ambiente (por ejemplo, un entorno de vista previa de Azure Static Web Apps), hay que revisarlos ahí. En `proud-river` no están.

## 3. Seguridad

| Hallazgo | Severidad | Estado en IT-11 |
|---|---|---|
| HAL-036 Recuperar contraseña: reCAPTCHA | Normal | **Corregido.** El widget se muestra listo («No soy un robot»), sin error de dominio, y la página no deja pedir el código sin resolverlo. Se probó con el envío cortado en el navegador: no salió ninguna solicitud. Queda sin comprobar si el backend también rechaza una solicitud sin CAPTCHA |
| HAL-041 Secreto del cliente de identidad en el código | Normal (impacto por confirmar) | Persiste |
| HAL-042 La API acepta cambiar `CreatedAt` | Normal | Persiste: cambió a 1999-12-31 y se restauró el valor original |
| HAL-032, 033, 034, 035, 037, 046, 047 | Normal y Menor | Persisten sin cambios: CSP, sesión en sessionStorage, CORS `*`, nosniff, meta de localhost, registro público y encabezados del servidor de identidad |
| HAL-010 Credenciales precargadas en el login | Crítica, **riesgo aceptado** para QA | Sigue igual. Debe corregirse antes de producción |

## 4. Pruebas con escritura

Detalle de las 14 peticiones en `EV-IT11-ESCRITURAS-01_registro.txt`. HAL-043 y HAL-044 siguen corregidos; HAL-045 persiste al editar (PATCH 204 con aviso de éxito y sin cambios); HAL-042 y HAL-049 persisten. Estado final verificado: sin bloques el 09/12 ni el 10/12, sin grupos de Exámenes ni formularios «PRUEBA QA», `CreatedAt` y la preferencia de sonido con sus valores originales.

## 5. Resultado de la suite

61 pruebas: **40 pasan, 18 fallan y 3 se omiten** (los riesgos aceptados HAL-010, HAL-012 y HAL-025). Pasa ahora `[HAL-036]`. Las 18 que fallan son hallazgos abiertos. Con las horas de la semana anterior se ejecutaron todas las pruebas de Agenda y Ficha clínica. Detalle en `EV-IT11-SUITE-01_resultados.txt`.

## 6. Cambios en la carpeta del proyecto

El tester renombró la carpeta local a `plataforma_testing_MedFull.v3`. La carpeta oculta de Git había quedado en la `.v2`; se movió a la `.v3` (historial y conexión con GitHub intactos) y la `.v2`, que quedó vacía, se eliminó.

## 7. Para el desarrollador

1. **Confirmar dónde se publicaron** los cambios de HAL-014, HAL-018, HAL-032 y HAL-039: en `proud-river` sigue el build del 01/12.
2. **HAL-045:** aplicar en «Editar disponibilidad» la validación que ya tiene «Agregar».
3. **HAL-031:** igualar la pestaña y el encabezado de Precios.
4. **HAL-028, HAL-029, HAL-050:** texto del facilitador en Disponibilidad, cuenta propia en la lista de médicos y nombre del paciente en el título de la ficha.
5. **HAL-036:** opcionalmente, confirmar que el backend valida el token de reCAPTCHA.

La lista completa, por rol y prioridad, está en `04_PARA_DESARROLLO/HALLAZGOS_ABIERTOS.md`.
