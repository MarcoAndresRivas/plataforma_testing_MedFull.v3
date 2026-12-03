# IT-12 — Revisión del build nuevo del 03/12 (todos los hallazgos)

| Campo | Valor |
|---|---|
| Fecha | 2026-12-03, 12:00 a 12:50 (hora de Chile) |
| Aplicación | https://proud-river-0dbcd9e0f.5.azurestaticapps.net (Azure Static Web Apps, QA) |
| Versión | build `index-nzmrJDJm`, publicado el 03/12/2026 a las 11:59 (Last-Modified 14:59:59 GMT). Antes: `index-CWtV5LlP` del 01/12 |
| Perfiles | Doctor y Facilitador (cuentas de prueba). Los inicios de sesión los hizo el tester |
| Modo | Lectura y escritura. Escrituras con datos «PRUEBA QA IT-12», borradas o restauradas en la misma prueba. El navegador cortaba cualquier escritura a `dsaludprod.azure-api.net/medfull/v2` (producción): 0 intentos |
| Herramientas | Suite de Playwright Test (61 pruebas), revisión HTTP y del código publicado, Playwright MCP para escrituras, ficha clínica y tráfico |

## 1. Resumen

Esta vez **sí hay un build nuevo** en QA. El desarrollador informó como corregidos **HAL-014, HAL-018, HAL-032 y HAL-039**. Resultado: **HAL-018 y HAL-039 están corregidos; HAL-014 y HAL-032 siguen**. Además se corrigió **HAL-037**, que no estaba en la lista. Aparece un hallazgo nuevo de seguridad y configuración, **HAL-051** (Sentry).

Se reprobaron **los 48 hallazgos**: 24 activos, 19 verificados y 5 descartados o aceptados.

| Resultado | Cantidad | Hallazgos |
|---|---|---|
| Corregido (pasa a Verificado) | 3 | HAL-018, HAL-037 y HAL-039 |
| Persiste | 21 | HAL-011, 013, 014, 020, 022, 024, 026, 028, 029, 031, 032, 033, 034, 035, 041, 042, 045, 046, 047, 049 y 050 |
| Siguen corregidos (regresión) | 19 | HAL-001, 005, 006, 007, 008, 009, 015, 016, 017, 019, 021, 023, 027, 030, 036, 038, 040, 043 y 044 |
| Siguen descartados o aceptados | 5 | HAL-048 (no se reproduce); HAL-004, 010, 012 y 025 (riesgos aceptados, igual que antes) |
| Nuevo | 1 | HAL-051 (Menor, Seguridad) |

Quedan **22 hallazgos activos** (antes 24). Ninguno es Bloqueante ni Crítico.

## 2. Los cuatro informados como corregidos

| Hallazgo | Qué se revisó | Resultado |
|---|---|---|
| HAL-014 | Dashboard del médico y código publicado | **Persiste.** Sigue «Últimas Agendadas: Sin agendas próximas» y el estetoscopio sigue encima del texto. El texto está en el código nuevo. Prueba `[HAL-014]` falla (`EV-IT12-DASHBOARD-02_ultimas_agendadas.png`) |
| HAL-018 | Disponibilidad, vista Semana | **Corregido.** La escala parte en 0:00 y sigue 1:00, 2:00… hasta 23:00 (24 etiquetas con formato de hora) (`EV-IT12-DISPONIBILIDAD-05_escala_semana.png`). Prueba `[HAL-018]` nueva |
| HAL-032 | Encabezados y HTML del sitio | **Persiste.** El build agrega `Referrer-Policy: same-origin` (bien), pero sigue sin Content-Security-Policy (ni Report-Only, ni `<meta>`) y sin X-Frame-Options ni `frame-ancestors`, que es lo que pide el hallazgo. Prueba `[HAL-032]` falla |
| HAL-039 | Ficha clínica abierta desde una hora del 26/11 | **Corregido.** `GET Forms/Type/5/User/{id}/Default` sigue respondiendo 404 (no hay formulario predeterminado), pero el frontend ahora lo captura y sigue: ya no aparece `AxiosError` en la consola ni hay aviso. Queda solo la línea genérica del navegador por el 404, que la app no puede ocultar. La acción sugerida aceptaba esta salida. Prueba `[HAL-039]` ajustada |

## 3. Seguridad

| Hallazgo | Severidad | Estado en IT-12 |
|---|---|---|
| **HAL-051 Sentry en QA (nuevo)** | Menor | **Nuevo.** El build inicializa Sentry con `environment: "production"` aunque está en QA, envía en cada carga tres métricas fijas de ejemplo (`button_click` 1, `page_load_time` 150, `response_time` 200), graba el 10 % de las sesiones (Replay, con el enmascarado por defecto) y captura la consola (log, warn, error). Se vio el envío a `sentry.io/api/1390103/envelope`. En una app con datos de salud, grabar sesiones debe ser una decisión explícita y la Ficha clínica debería quedar excluida |
| HAL-037 Meta de localhost en index.html | Trivial | **Corregido** (prueba `[HAL-037]` pasa) |
| HAL-032 CSP y anti-framing | Normal | Persiste (ver sección 2) |
| HAL-041 Secreto del cliente de identidad en el código | Normal (impacto por confirmar) | Persiste en el build nuevo (valor no leído) |
| HAL-042 La API acepta cambiar `CreatedAt` | Normal | Persiste: cambió a 1999-12-31 y se restauró el valor original |
| HAL-050 Nombre del paciente en el título de la pestaña | Menor | Persiste: el código nuevo sigue armando el título con el nombre del paciente |
| HAL-033, 034, 035, 046, 047 | Normal y Menor | Persisten sin cambios: sesión en sessionStorage, CORS `*`, nosniff, registro público y encabezados del servidor de identidad |
| HAL-010 Credenciales precargadas en el login | Crítica, **riesgo aceptado** para QA | Sigue igual. Debe corregirse antes de producción |

## 4. Pruebas con escritura

Detalle de las 12 peticiones en `EV-IT12-ESCRITURAS-01_registro.txt`. HAL-043 y HAL-044 siguen corregidos; HAL-045 persiste al editar (PATCH 204 con aviso de éxito y sin cambios); HAL-042 y HAL-049 persisten. Dos PATCH de Usuarios salieron con un id equivocado y fueron rechazados (400), sin cambios. Estado final verificado: sin bloques el 09/12 ni el 10/12, sin grupos de Exámenes ni formularios «PRUEBA QA», `CreatedAt` y la preferencia de sonido con sus valores originales.

## 5. Otras revisiones

- **HAL-020:** el panel lateral depende del ícono que se pulsó, no de la ruta. Tras el ícono Agenda, `/documents` sigue con «Agenda · Pacientes hoy»; y al abrir `/agenda` o `/calendar` por URL se ve el panel «Dashboard».
- **HAL-031:** Precios sigue con la pestaña «Precios de consulta | Medfull» y el encabezado «Precios consulta».
- **HAL-013, 024, 011:** sin cambios (tarjeta «6 Total · 0 Nuevos», `size=99999999`, backend de producción en el dashboard y la Agenda).
- **HAL-027, 038, 043, 044, 036:** siguen corregidos.

## 6. Resultado de la suite

61 pruebas: **41 pasan, 17 fallan y 3 se omiten** (los riesgos aceptados HAL-010, HAL-012 y HAL-025). Pasa ahora `[HAL-037]`. Las 17 que fallan son hallazgos abiertos (incluida `[HAL-039]` en la versión anterior de la prueba, que no aceptaba ningún 404). Detalle en `EV-IT12-SUITE-01_resultados.txt`.

Cambios en la suite después de la corrida (comprobados a mano en el ambiente; entran en la próxima corrida):

| Prueba | Cambio |
|---|---|
| `[HAL-018]` (doctor, `disponibilidad.spec.ts`) | Nueva: la escala de la vista Semana parte en 0:00 y todas las etiquetas tienen formato de hora |
| `[HAL-039]` (doctor, `ficha_clinica.spec.ts`) | Ajustada: tolera el 404 ya capturado de `Forms/Type/.../Default` y falla si hay otro 4xx o un `AxiosError` / error sin capturar en la consola |
| `[HAL-051]` (publico, `identidad.spec.ts`) | Nueva: revisa en el bundle público que Sentry no use `environment: "production"`, no grabe sesiones y no envíe métricas de ejemplo. Solo lee el código; no envía nada a Sentry |

## 7. Para el desarrollador

1. **HAL-014:** cambiar «Últimas Agendadas» por «Próximas horas» y llevar el estetoscopio detrás del contenido. El texto sigue en el build de hoy.
2. **HAL-032:** falta la Content-Security-Policy y `frame-ancestors 'none'` (o `X-Frame-Options: DENY`) en `staticwebapp.config.json`. El `Referrer-Policy` que se agregó está bien, pero no cubre este hallazgo.
3. **HAL-051 (nuevo):** `environment` por ambiente, quitar las métricas de ejemplo y decidir si se graba la sesión; si se mantiene, excluir la Ficha clínica.
4. **HAL-045:** aplicar en «Editar disponibilidad» la validación que ya tiene «Agregar».
5. **HAL-050, HAL-031, HAL-028, HAL-029, HAL-020:** título de la ficha sin el nombre del paciente, pestaña de Precios, textos y lista del facilitador, panel lateral según la ruta.

La lista completa, por rol y prioridad, está en `04_PARA_DESARROLLO/HALLAZGOS_ABIERTOS.md`.
