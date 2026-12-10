# IT-14 — Revisión del build del 10/12 (todos los hallazgos)

| Campo | Valor |
|---|---|
| Fecha | 2026-12-10, 10:30 a 11:40 (hora de Chile) |
| Aplicación | https://proud-river-0dbcd9e0f.5.azurestaticapps.net (Azure Static Web Apps, QA) |
| Versión | build `index-DuSB7kMj`, publicado el 10/12/2026 a las 09:18 (Last-Modified 12:18:41 GMT). Antes: `index-BzsN5qPE` del 04/12 |
| Perfiles | Doctor y Facilitador (cuentas de prueba). Los inicios de sesión los hizo el tester |
| Modo | Lectura y escritura. Escrituras con datos «PRUEBA QA IT-14», borradas o restauradas en la misma prueba. El navegador cortaba cualquier escritura a `dsaludprod.azure-api.net/medfull/v2` (producción): ninguna salió a esa ruta |
| Herramientas | Suite de Playwright Test: apertura (65 pruebas), corrida corta de HAL-024 (2 pruebas) y cierre con escrituras automatizadas (71 pruebas). Revisión HTTP, de la CSP y del código publicado. Playwright MCP para la revisión manual de cada hallazgo informado, la consola y el tráfico |

## 1. Resumen

Sí hay un build nuevo, del jueves 10/12. El desarrollador informó como corregidos **HAL-020, HAL-024, HAL-028, HAL-031 y HAL-042**. Se revisaron uno por uno, a mano y con la suite:

| Hallazgo | Informado | Resultado en IT-14 |
|---|---|---|
| HAL-020 Panel lateral no sigue a la sección | Corregido | **Corregido** (ya lo estaba desde IT-13; sigue así) |
| HAL-031 Título de la pestaña de Precios | Corregido | **Corregido** |
| HAL-024 Catálogos repetidos y `size=99999999` | Corregido | **Cambio parcial.** Los catálogos ya se piden una sola vez por sesión; Equipo médico sigue sin paginar (`size=99999999`) |
| HAL-028 «Selecciona un médico para ver sus pacientes.» | Corregido | **Persiste.** El texto no cambió |
| HAL-042 La API acepta cambiar `CreatedAt` | Corregido | **Persiste.** Cambió a 1999-12-31 (se restauró) |

Además quedó corregido **HAL-026** (rutas exclusivas del médico abiertas por el facilitador), que no estaba en la lista. No hay hallazgos nuevos.

Se reprobaron **los 50 hallazgos**: 16 activos, 29 verificados y 5 descartados o aceptados.

| Resultado | Cantidad | Hallazgos |
|---|---|---|
| Corregido (pasa a Verificado) | 2 | HAL-026 y HAL-031 |
| Persiste (sigue abierto) | 16 | HAL-011, 013, 014, 022, 024 (parcial), 028, 029, 033, 034, 035, 041, 042, 046, 047, 051 y 052 |
| Siguen corregidos (regresión) | 27 | HAL-001, 005, 006, 007, 008, 009, 015, 016, 017, 018, 019, 020, 021, 023, 027, 030, 032, 036, 037, 038, 039, 040, 043, 044, 045, 049 y 050 |
| Siguen descartados o aceptados | 5 | HAL-048 (no se reproduce); HAL-004, 010, 012 y 025 (riesgos aceptados) |
| Nuevo | 0 | — |

Quedan **16 hallazgos activos** (antes 18). Ninguno es Bloqueante ni Crítico.

## 2. Los cinco informados como corregidos

| Hallazgo | Qué se revisó | Resultado |
|---|---|---|
| HAL-020 | Panel lateral tras el ícono Agenda y al abrir por URL | **Sigue corregido.** `/documents` y `/alerts` muestran el panel «Dashboard»; `/agenda` por URL muestra «Agenda · Pacientes hoy» y `/ingresos`, «Configuración». Prueba `[HAL-020]` pasa (`EV-IT14-REVISION_HAL020-02_agenda_a_documentos.png`, `EV-IT14-REVISION_HAL020-03_documentos_a_alertas.png`) |
| HAL-031 | Título de la pestaña en Tipos y Precios de consulta | **Corregido.** «Precios consulta \| Medfull» coincide con el encabezado y el menú; Tipos de consulta también. Prueba `[HAL-031]` pasa (`EV-IT14-REVISION_HAL031-01_precios_consulta.png`) |
| HAL-024 | Peticiones repetidas y paginación | **Cambio parcial.** Después de 5 cambios entre Dashboard, Disponibilidad y Agenda y 3 cambios de vista del calendario, `Services?types=1`, `Users/{id}/GetServices` y `Staffs/User/{id}` se piden **una sola vez** (solo se repite `Availabilities`, que depende del rango). Prueba nueva `[HAL-024]` «catálogos una sola vez» pasa. **Falta** paginar: `/Staffs/User/{id}?page=1&size=99999999` sigue saliendo, y `PrescriptionGroups` también usa `size=99999999` en el código. Prueba `[HAL-024]` «sin `size=99999999`» falla (`EV-IT14-REVISION_HAL024-01_disponibilidad_carga.png`) |
| HAL-028 | Disponibilidad del facilitador antes de elegir médico | **Persiste.** Sigue «Selecciona un médico para ver sus pacientes.». El código tiene un solo texto para «sin médico elegido» (`sidebar.select_doctor`) y no cambió. Prueba `[HAL-028]` falla (`EV-IT14-REVISION_HAL028-01_facilitador_disponibilidad_sin_medico.png`) |
| HAL-042 | PATCH a `/admin/v2/api/Users/{id}` con `/CreatedAt` | **Persiste.** Respondió 200 y `CreatedAt` quedó en 1999-12-31; se restauró al valor original (2020-04-21) y se verificó. La prueba automática del proyecto `escrituras` lo confirma (`EV-IT14-ESCRITURAS-01_registro.txt`, `EV-IT14-ESCRITURAS-02_suite.txt`) |

**Observación sobre HAL-042:** el código nuevo tiene en el cliente una lista de rutas permitidas al actualizar el perfil (`updateProfile`, un `Set`) que incluye `/CreatedAt`, `/UpdatedAt` y `/DeletedAt` junto con los campos editables. Ese filtro solo limita lo que envía la app; la corrección tiene que estar en la API, que debe rechazar cualquier patch con rutas de auditoría, identidad, roles o membresías.

**Corregido sin estar en la lista: HAL-026.** El facilitador que abre por URL las 7 secciones exclusivas del médico (`/ingresos`, `/consultation-types`, `/consultation-prices` y las 4 de `/formularios`) vuelve a `/dashboard`. Sus secciones propias (Información personal, Preferencias y Equipo médico) siguen abriendo y el médico sigue abriendo las 7. Prueba `[HAL-026]` pasa (`EV-IT14-REVISION_HAL026-01_facilitador_abre_ingresos.png`, `EV-IT14-REVISION_HAL026-02_facilitador_abre_consultation-prices.png`).

## 3. Seguridad

| Hallazgo | Severidad | Estado en IT-14 |
|---|---|---|
| HAL-052 La CSP bloquea servicios de la app | Menor, prioridad Alta | Persiste: la CSP no cambió. `connect-src` sigue sin `https://dsalud-comm-prod.azurewebsites.net` y `https://*.sentry.io` no cubre `sentry.io`. La consola lo muestra: «Connecting to 'https://sentry.io/api/…/envelope/…' violates … connect-src» y «Refused to connect». El Chat dice «No se pudieron recuperar las conversaciones.» |
| HAL-051 Sentry en QA como producción | Menor | Persiste: `environment` «production», Replay al 10 % y tres métricas de ejemplo |
| HAL-041 Secreto del cliente de identidad en el código | Normal (impacto por confirmar) | Persiste (valor no copiado) |
| HAL-042 La API acepta cambiar `CreatedAt` | Normal | Persiste (informado como corregido) |
| HAL-033, 034, 035, 046, 047 | Normal y Menor | Persisten sin cambios. HAL-035: además `/favicon.ico` responde 404 en cada carga |
| HAL-032 CSP y anti-framing | Normal | Sigue corregido: encabezados idénticos a IT-13 |
| HAL-010 Credenciales precargadas en el login | Crítica, **riesgo aceptado** para QA | Sigue igual. Efecto visto hoy: al guardar la sesión del médico con `npm run login` se guardó la cuenta del facilitador porque el formulario viene relleno con esa cuenta; hubo que repetir el login borrando lo relleno. Debe corregirse antes de producción |

Detalle del build, los encabezados y el código en `EV-IT14-SEGURIDAD-01_build_encabezados.txt`.

## 4. Pruebas con escritura

Manuales (2 peticiones, `EV-IT14-ESCRITURAS-01_registro.txt`) y de la suite (10 peticiones, `EV-IT14-ESCRITURAS-02_suite.txt`):

- **Persiste:** HAL-042 (informado como corregido).
- **Siguen corregidos:** HAL-043, HAL-044, HAL-045 y HAL-049 (Teleconsulta se guarda; en Clínica Biobío avisa que faltan los precios; el término anterior al inicio avisa y no envía nada; Exámenes y Formularios avisan al crear y al eliminar).
- Ninguna escritura salió a producción (`medfull/v2`). La prueba «Estado limpio» pasó: no quedan datos «PRUEBA QA IT-14».

Estado final verificado: `CreatedAt` y la preferencia de sonido con sus valores originales; sin bloques, grupos de Exámenes ni formularios de prueba.

## 5. Otras revisiones

- **Sin cambios:** HAL-013 («6 Total · 0 Nuevos»), HAL-014 («Últimas Agendadas» con el estetoscopio encima del texto; el texto está en el código), HAL-011, HAL-022, HAL-029 y la configuración de Sentry (HAL-051).
- **Siguen corregidos:** HAL-018, HAL-027 (Ingresos abre con el período 10/11 a 10/12/2026), HAL-036 (reCAPTCHA), HAL-038, HAL-039, HAL-040 (sin `console.log` en el bundle principal) y HAL-050.

## 6. Resultado de la suite

| Corrida | Hora (Chile) | Pruebas | Pasan | Fallan | Omitidas |
|---|---|---|---|---|---|
| Apertura (solo lectura) | 10:34 | 65 | 47 | 14 | 4 |
| Corrida corta de HAL-024 | 11:07 | 2 | 1 | 1 | 0 |
| **Cierre (completa, con escrituras)** | 11:26 | **71** | **52** | **15** | **4** |

- **Sin diferencias entre apertura y cierre** en las pruebas que se repiten. El cierre suma 6 pruebas: la nueva de HAL-024 y las 5 del proyecto `escrituras`.
- **Pasan ahora** `[HAL-031]` y `[HAL-026]`, que fallaban en IT-13, y la prueba nueva de HAL-024.
- **Las 15 fallas son hallazgos abiertos:** HAL-011, 014, 024 (`size=99999999`), 028, 029, 033, 034, 035, 041, 042, 046, 047, 051 y 052 (dos pruebas: la CSP y la consola).
- **Las 4 omitidas:** los riesgos aceptados HAL-010, HAL-012 y HAL-025, y CP-020 de solo lectura (sin bloques futuros esta semana). La versión de CP-020 con escrituras pasó.
- **Prueba nueva:** `[HAL-024]` «Los catálogos de Disponibilidad y Agenda se piden una sola vez por sesión» (proyecto `doctor`). La prueba de `size=99999999` sigue separada y falla.

Detalle en `EV-IT14-SUITE-01_resultados.txt` (apertura) y `EV-IT14-SUITE-02_cierre.txt` (cierre).

## 7. Para el desarrollador

1. **HAL-024 (falta una parte):** paginar Equipo médico (`Staffs/User`) y `PrescriptionGroups` en vez de pedir `size=99999999`. Los catálogos ya están bien.
2. **HAL-042 (la corrección debe estar en la API):** rechazar completo un patch con `/CreatedAt`, `/UpdatedAt`, `/DeletedAt` y cualquier ruta de auditoría, identidad, roles o membresías. Se puede probar con la prueba `[HAL-042]` de la suite.
3. **HAL-028:** cambiar el texto de Disponibilidad del facilitador (clave `sidebar.select_doctor`), por ejemplo «Selecciona un médico para ver su disponibilidad».
4. **HAL-052 (conviene antes de seguir con la CSP):** agregar `https://dsalud-comm-prod.azurewebsites.net` (y `wss://` si el Chat usa WebSocket) y `https://sentry.io` a `connect-src`; probar con la consola abierta.
5. **HAL-014:** cambiar «Últimas Agendadas» y llevar el estetoscopio detrás del texto.
6. **HAL-051:** `environment` por ambiente y quitar las métricas de ejemplo.
7. **Facilitador (HAL-029)** y **backend (HAL-034 y 035)**, según su prioridad.

Confirmados como corregidos: HAL-020, HAL-031 y HAL-026. La lista completa está en `04_PARA_DESARROLLO/HALLAZGOS_ABIERTOS.md`.
