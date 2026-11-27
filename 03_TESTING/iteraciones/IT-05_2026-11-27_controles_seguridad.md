# IT-05 — Controles de seguridad según la Guía de seguridad para desarrollo y revisión

| Campo | Valor |
|---|---|
| Fecha | 2026-11-27 |
| Aplicación | https://proud-river-0dbcd9e0f.5.azurestaticapps.net (Azure Static Web Apps, QA) |
| Versión | build `index-C8kCgWpM` (chunk de login `login-Cpg53cvx.js`, recuperación `forgot-password-B6Fsi8LZ.js`) |
| Perfiles | Sin sesión (público). Para la sesión se revisó solo la **estructura** de la sesión guardada en IT-04, sin registrar valores. |
| Modo | Solo lectura: GET y OPTIONS sin token. En Recuperar contraseña no se escribió ni se envió nada. |
| Herramientas | Playwright MCP (navegador y `page.request` para encabezados), lectura del código público del frontend |
| Base | `docs/GUIA_SEGURIDAD_DESARROLLO.md` (secciones 1 a 5) |

## 1. Qué se revisó y qué no

La guía pide, por cada control, un caso permitido, uno denegado y, si corresponde, la falla de la dependencia; y registrar por separado lo verificado **en código**, **en pruebas automatizadas** y **en el entorno desplegado**. Los 21 controles quedan en `03_TESTING/datos/controles.csv` con la ficha «Control revisado» completa, y el Informe Final los presenta en la sección 10.

| Estado | Controles |
|---|---|
| ✅ Verificado | SEG-4.1 HTTPS y HSTS · SEG-5.2 Evidencia sin secretos · SEG-5.3 Versión y tipo de verificación registrados |
| 🔴 Hallazgo | SEG-1.1 (HAL-026) · SEG-2.4 (HAL-036) · SEG-3.3 (HAL-033, HAL-010) · SEG-4.2 (HAL-032) · SEG-4.3 (HAL-035) · SEG-5.1 (HAL-011) |
| ⏳ Pendiente de verificación | SEG-1.2 a SEG-1.6, SEG-2.1 a SEG-2.3, SEG-3.1, SEG-3.2, SEG-4.4, SEG-4.5 |

Los pendientes **no se probaron a propósito**: exigen llamar la API con el token de otro rol, escribir en el backend, enviar correos de recuperación o ver la configuración de Azure. La guía aclara que la revisión por sí sola no autoriza eso. Cada uno indica en `requiere` qué hace falta para cerrarlo.

## 2. Resultados

| Caso | Resultado | Hallazgos | Detalle |
|---|---|---|---|
| CP-032 CSP y protección contra framing | Falla | HAL-032 | Sin Content-Security-Policy, X-Frame-Options ni frame-ancestors |
| CP-033 HTTPS y HSTS | Pasa | — | http→https 301; HSTS de 126 días con includeSubDomains y preload |
| CP-034 nosniff y Content-Type | Pasa con observaciones | HAL-035 | Falta en las respuestas 404 y en la API |
| CP-035 La API exige sesión | Pasa | — | 401 con `WWW-Authenticate: Bearer` |
| CP-036 CORS ante un origen ajeno | Pasa con observaciones | HAL-034 | `Access-Control-Allow-Origin: *` |
| CP-037 Recuperar contraseña (sin enviar) | Falla | HAL-036 | reCAPTCHA sin clave de sitio; aviso de error al abrir |
| CP-038 Sesión en el navegador | Falla | HAL-033 | Tokens y datos personales en `sessionStorage` |
| CP-039 Código público sin credenciales | Falla | HAL-010, HAL-037 | Cuenta facilitador en `initialValues`; meta de localhost |

**Reprueba:** HAL-010 persiste en el build nuevo (sigue como riesgo aceptado para QA).

## 3. Hallazgos nuevos

| ID | Severidad | Hallazgo |
|---|---|---|
| HAL-032 | Normal | Sin Content-Security-Policy ni protección contra framing |
| HAL-033 | Normal | La sesión completa (tokens y datos personales) queda en `sessionStorage` |
| HAL-034 | Menor | La API acepta peticiones de cualquier origen (CORS `*`) |
| HAL-035 | Menor | Respuestas de error del sitio y de la API sin nosniff ni HSTS |
| HAL-036 | Normal | Recuperar contraseña: reCAPTCHA sin clave de sitio y error al abrir la página |
| HAL-037 | Trivial | `index.html` conserva una meta `Access-Control-Allow-Origin` de localhost |

HAL-032 y HAL-033 se potencian: sin CSP, un script inyectado puede leer el access token (24 h) y el refresh token y renovar la sesión fuera del navegador.

## 4. Pruebas automatizadas agregadas

- `modulos/publico/seguridad.spec.ts`: HSTS y redirección (CP-033), API sin sesión (CP-035) y una prueba por hallazgo abierto: [HAL-032], [HAL-034], [HAL-035], [HAL-036] y [HAL-037]. No necesitan sesión.
- `modulos/doctor/sesion.spec.ts`: [HAL-033], revisa que la sesión no deje el refresh token ni datos personales en el almacenamiento.
- La salvaguarda de solo lectura de `fixtures.ts` ahora mira solo los hosts de Medfull, para que las peticiones propias de reCAPTCHA no la disparen.

## 5. Evidencias

- `EV-IT05-SEGURIDAD-01_encabezados_http.txt`: encabezados del sitio y de la API.
- `EV-IT05-RECUPERACION-01_error_al_cargar_sin_recaptcha.png` y `EV-IT05-RECUPERACION-02_recaptcha_sin_clave.txt`.
- `EV-IT05-SESION-01_estructura_authState.txt`: solo nombres de campos y vida de los tokens.

## 6. Para cerrar los pendientes (propuesta al equipo)

1. **Autorización de solo GET con tokens de prueba:** SEG-1.1 (facilitador contra las APIs del médico), SEG-1.2 (médico fuera de su equipo) y SEG-3.1 (token reutilizado después del logout).
2. **Buzón de prueba y correo inexistente acordado**, una vez corregido HAL-036: SEG-2.1 a SEG-2.4.
3. **Datos de prueba con escritura autorizada:** SEG-1.3 y SEG-1.4.
4. **Evidencia del equipo:** SEG-1.5 (¿existe el cambio de contraseña?), SEG-1.6 y SEG-3.2 (pruebas con dobles), SEG-4.4 y SEG-4.5 (configuración de Azure).
