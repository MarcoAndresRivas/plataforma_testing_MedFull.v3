# IT-13 — Revisión del build del 04/12 (todos los hallazgos)

| Campo | Valor |
|---|---|
| Fecha | 2026-12-07, 08:40 a 09:30 (hora de Chile) |
| Aplicación | https://proud-river-0dbcd9e0f.5.azurestaticapps.net (Azure Static Web Apps, QA) |
| Versión | build `index-BzsN5qPE`, publicado el 04/12/2026 a las 15:24 (Last-Modified 18:24:47 GMT). Antes: `index-nzmrJDJm` del 03/12 |
| Perfiles | Doctor y Facilitador (cuentas de prueba). Los inicios de sesión los hizo el tester |
| Modo | Lectura y escritura. Escrituras con datos «PRUEBA QA IT-13», borradas o restauradas en la misma prueba. El navegador cortaba cualquier escritura a `dsaludprod.azure-api.net/medfull/v2` (producción): 0 intentos |
| Herramientas | Suite de Playwright Test: apertura (63 pruebas) y cierre con escrituras automatizadas (70 pruebas). Revisión HTTP, de la CSP y del código publicado. Playwright MCP para escrituras, ficha clínica, consola y tráfico |

## 1. Resumen

Sí hay un build nuevo, del viernes 04/12. El desarrollador informó como corregidos **HAL-020, HAL-032, HAL-045 y HAL-050**: **los cuatro están corregidos**. También se corrigió **HAL-049**, que no estaba en la lista. La CSP nueva (la corrección de HAL-032) deja fuera dos servicios que usa la app: se registra como **HAL-052**.

Se reprobaron **los 49 hallazgos**: 22 activos, 22 verificados y 5 descartados o aceptados.

| Resultado | Cantidad | Hallazgos |
|---|---|---|
| Corregido (pasa a Verificado) | 5 | HAL-020, HAL-032, HAL-045, HAL-049 y HAL-050 |
| Persiste | 17 | HAL-011, 013, 014, 022, 024, 026, 028, 029, 031, 033, 034, 035, 041, 042, 046, 047 y 051 |
| Siguen corregidos (regresión) | 22 | HAL-001, 005, 006, 007, 008, 009, 015, 016, 017, 018, 019, 021, 023, 027, 030, 036, 037, 038, 039, 040, 043 y 044 |
| Siguen descartados o aceptados | 5 | HAL-048 (no se reproduce); HAL-004, 010, 012 y 025 (riesgos aceptados) |
| Nuevo | 1 | HAL-052 (Menor, prioridad Alta, Seguridad) |

Quedan **18 hallazgos activos** (antes 22). Ninguno es Bloqueante ni Crítico.

## 2. Los cuatro informados como corregidos

| Hallazgo | Qué se revisó | Resultado |
|---|---|---|
| HAL-020 | Panel lateral al cambiar de sección con el ícono y por URL | **Corregido.** Tras el ícono Agenda, `/documents` muestra «Dashboard · Documentos»; `/agenda` por URL muestra «Agenda · Pacientes hoy» y `/ingresos`, «Configuración». Prueba `[HAL-020]` pasa (`EV-IT13-DOCUMENTOS-02_panel_lateral.png`) |
| HAL-032 | Encabezados del sitio | **Corregido.** Content-Security-Policy efectiva con `frame-ancestors 'none'`, `object-src 'none'`, `base-uri 'self'` y `script-src` sin `'unsafe-inline'`, más `X-Frame-Options: DENY`. Prueba `[HAL-032]` pasa. Observaciones menores: `style-src 'unsafe-inline'`, `img-src https:` y `https://unpkg.com` en `connect-src`. Ver HAL-052 |
| HAL-045 | Editar disponibilidad con término anterior al inicio | **Corregido.** Aviso «La hora de término debe ser posterior a la hora de inicio.», el formulario queda abierto y no se envía nada. Con un término válido (22:45) se guarda y queda al recargar (`EV-IT13-DISPONIBILIDAD-07_editar_termino_antes_de_inicio.png`) |
| HAL-050 | Ficha abierta desde una hora del 26/11 | **Corregido.** El título queda «Ficha clínica \| Medfull» al entrar, 6 s después y tras recargar. Prueba `[HAL-050]` pasa (`EV-IT13-FICHA-01_ficha_desde_agenda.png`, ficha tapada) |

## 3. Seguridad

| Hallazgo | Severidad | Estado en IT-13 |
|---|---|---|
| **HAL-052 La CSP bloquea servicios de la app (nuevo)** | Menor, prioridad Alta | **Nuevo.** `connect-src` no incluye `https://dsalud-comm-prod.azurewebsites.net` (servicio del Chat): la petición se bloquea en el navegador y hubo 68 bloqueos al recorrer 16 secciones. Incluye `https://*.sentry.io`, que no cubre `sentry.io`, adonde apunta el dsn: los envíos de Sentry se bloquean. Cada bloqueo deja un error en la consola. Con esta CSP el Chat no funcionará aunque el servicio exista, también en producción |
| HAL-032 CSP y anti-framing | Normal | **Corregido** |
| HAL-051 Sentry en QA como producción | Menor | Persiste: la configuración no cambió (por ahora la CSP impide los envíos) |
| HAL-041 Secreto del cliente de identidad en el código | Normal (impacto por confirmar) | Persiste (valor no copiado) |
| HAL-042 La API acepta cambiar `CreatedAt` | Normal | Persiste: cambió a 1999-12-31 y se restauró |
| HAL-033, 034, 035, 046, 047 | Normal y Menor | Persisten sin cambios |
| HAL-050 Nombre del paciente en el título | Menor | **Corregido** |
| HAL-010 Credenciales precargadas en el login | Crítica, **riesgo aceptado** para QA | Sigue igual (el login pasó a `/auth/login`). Debe corregirse antes de producción |

## 4. Pruebas con escritura

Detalle de las 10 peticiones en `EV-IT13-ESCRITURAS-01_registro.txt`:

- **Corregidos:** HAL-045 y HAL-049. Exámenes ahora avisa al crear y al eliminar, usa el diálogo propio y valida el nombre vacío. Formularios usa «El formulario…» con mayúscula.
- **Siguen corregidos:** HAL-043 y HAL-044.
- **Persiste:** HAL-042.

Estado final verificado: sin bloques de prueba, sin grupos ni formularios «PRUEBA QA», y `CreatedAt` y la preferencia de sonido con sus valores originales.

## 5. Otras revisiones

- **El login cambió de ruta:** ahora está en `/auth/login` («Bienvenido | Medfull») y Recuperar contraseña en `/auth/forgot-password`. Las pruebas de la suite pasan.
- **Sin cambios:** HAL-014 («Últimas Agendadas» con el estetoscopio encima), HAL-013, HAL-031, HAL-024, HAL-011, HAL-022 y los del facilitador (HAL-026, 028 y 029).
- **Siguen corregidos:** HAL-018, HAL-039, HAL-038, HAL-036 (reCAPTCHA funciona con la CSP nueva) y HAL-040.

## 6. Resultado de la suite (apertura)

63 pruebas: **45 pasan, 14 fallan y 4 se omiten**. Las omitidas son los riesgos aceptados HAL-010, HAL-012 y HAL-025, más CP-020, que no tenía bloques futuros para editar (tema de datos). Pasan ahora `[HAL-020]`, `[HAL-032]` y `[HAL-050]`. Las 14 que fallan son hallazgos abiertos. Detalle en `EV-IT13-SUITE-01_resultados.txt`.

Después de la corrida se agregó `[HAL-052]` (publico, `seguridad.spec.ts`). La prueba lee del bundle público los servicios configurados (`communicationUrl`, `notificationUrl`, `signalrUrl` y el dsn de Sentry) y comprueba que `connect-src` los permita. Se comprobó a mano y falla por el Chat y por `sentry.io`.

## 7. Corrida de cierre (metodología nueva)

Desde esta iteración, cada iteración termina con una corrida completa de la suite, con las escrituras automatizadas (proyecto `escrituras`). Así el resultado oficial es automático y se puede contrastar con la apertura. Detalle en `EV-IT13-SUITE-02_cierre.txt` y `EV-IT13-ESCRITURAS-02_suite.txt`.

| Corrida | Pruebas | Pasan | Fallan | Omitidas |
|---|---|---|---|---|
| Apertura (08:45, solo lectura) | 63 | 45 | 14 | 4 |
| Cierre (09:50, con escrituras) | 70 | 48 | 16 | 6 |
| Corrida corta (10:08, 3 pruebas) | 3 | 2 | 1 | 0 |
| **Resultado final** | 70 | **49** | **17** | **4** |

- **Sin hallazgos nuevos en el cierre.**
  - Las 17 fallas son hallazgos abiertos, incluidas las dos pruebas nuevas de HAL-052 y la de HAL-042.
  - Las cuatro omitidas son tres riesgos aceptados (HAL-010, HAL-012 y HAL-025) y CP-020 de solo lectura, sin bloques futuros. Su versión con escrituras pasó.
- **Las escrituras automatizadas pasan** para HAL-043, HAL-044, HAL-045, HAL-049 y CP-020. HAL-042 sigue abierto (se restauró `CreatedAt`). La suite hizo 10 escrituras, ninguna a producción, y la prueba «Estado limpio» pasó.
- **El contraste encontró dos fallas de la suite, ya corregidas:**
  - `[HAL-024]` pasó en falso en el cierre sin cambio de build. La petición sigue con `size=99999999`, pero la prueba miraba antes de que llegara. Ahora la espera.
  - El proyecto escrituras en modo serial saltó HAL-049 y «Estado limpio» tras la falla de HAL-042. Ahora corre en modo normal; se repitieron en la corrida corta.
- **La evidencia de CP-020 mostraba «Editar disponibilidad» vacío** desde la vista Semana, igual que en IT-06 a IT-12. Se revisó a mano con un bloque de prueba: el formulario se llena un instante después de abrirse. No es un defecto; la captura se tomaba antes de que cargara. La prueba ahora espera los datos (`EV-IT13-DISPONIBILIDAD-08_editar_semana_carga_datos.png`).
- **En la corrida corta, el registro de escrituras repitió las 4 de HAL-049.** El adjunto del reporte tiene 4. Ahora cada línea lleva id, orden y hora, y `registro_escrituras.py` descarta repetidas.

## 8. Para el desarrollador

1. **HAL-052 (nuevo, conviene antes de seguir con la CSP):**
   - Agregar `https://dsalud-comm-prod.azurewebsites.net` (y `wss://` si el Chat usa WebSocket) a `connect-src`.
   - Agregar `https://sentry.io`, o usar el host de ingesta o un tunnel.
   - Probar todo con la consola abierta, incluida la teleconsulta, antes de publicar.
2. **HAL-014:** cambiar «Últimas Agendadas» y llevar el estetoscopio detrás del texto.
3. **HAL-031:** igualar la pestaña y el encabezado de Precios.
4. **HAL-051:** `environment` por ambiente y quitar las métricas de ejemplo.
5. **Facilitador (HAL-026, 028 y 029)** y **backend (HAL-042, 034 y 035)**, según su prioridad.

La lista completa está en `04_PARA_DESARROLLO/HALLAZGOS_ABIERTOS.md`.
