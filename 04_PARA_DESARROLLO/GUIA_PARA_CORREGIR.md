# Guía para corregir los hallazgos abiertos

Por cada hallazgo: qué cambiar (ejemplo) y cómo comprobarlo sin credenciales. Detalle completo en `HALLAZGOS_ABIERTOS.md`. Los comandos van en PowerShell, carpeta `03_TESTING/pruebas` del repositorio.

Comprobación general tras desplegar: `npx playwright test --project=publico` (no necesita sesión).

## HAL-029 — El facilitador aparece en su propia lista
- Hoy: el backend ya devuelve `facilitatorDoctors` sin el facilitador (2 médicos), pero el front (`doctorOptions`) agrega primero la cuenta propia y `selectDefaultDoctor()` elige `doctorOptions[0]`. Por eso un cambio solo de backend no modifica la pantalla.
- Cambio: quitar la cuenta propia de `doctorOptions` (dejar solo `facilitatorDoctors`) o, si debe estar, no elegirla por defecto.
- Verificar: el sitio debe servir un `index-*.js` distinto de `index-CZWxMnP3.js`; luego, la suite con sesión de facilitador.

## HAL-055 — Chat apunta a un host que no existe
- Hoy: `communicationUrl: "dsalud-comm-prod.azurewebsites.net"` no resuelve (NXDOMAIN).
- Cambio: poner el host real del servicio de chat en la configuración y volver a construir.
- Verificar: `nslookup <host nuevo>` debe devolver una IP.

## HAL-053 — Corregido (IT-18)
- Verificado en el build `index-Dy8TqNaj`: Preferencias guarda con `PATCH /Users/Update/Self`.

## HAL-042 — PATCH acepta rutas que no debería (`/CreatedAt`)
- Cambio (C#): lista blanca de campos editables antes de aplicar el parche.
```csharp
var permitidos = new[] { "/Name", "/LastName", "/PhotoUrl", "/IsNotificationSoundActive" };
if (patch.Operations.Any(o => !permitidos.Contains(o.path, StringComparer.OrdinalIgnoreCase)))
    return BadRequest("Campo no editable");
```
- Estado (IT-19): `/Users/Update/Self` ya rechaza `/CreatedAt` (400). Falta `/Users/{id}`, que llamado directo sigue aceptándolo (200).
- Enfoque (confirmado con el equipo): basta **rechazar keys protegidas** en `/Users/{id}` (`/CreatedAt`, `/UpdatedAt`, `/DeletedAt`, identidad, roles, membresías) con 400. **No** restringir quién edita: ese servicio lo usan varios profesionales en esachs para editar pacientes, y debe seguir funcionando.
- Verificar: `PATCH /Users/{id}` con `/CreatedAt` debe dar 400 y no cambiar el dato; un PATCH con un campo normal de paciente debe seguir funcionando.
- Verificar: un PATCH con `/CreatedAt` a `/Users/{id}` debe responder 400 y no cambiar el dato.

## HAL-041 — `identityClientSecret` en el JavaScript público
- Cambio: un cliente de navegador no puede guardar secretos. Usar Authorization Code + PKCE con cliente público (sin secreto) y rotar el secreto actual.
- Verificar: buscar `identityClientSecret` en el `.js` publicado; no debe aparecer.

## HAL-046 — /Account/Register público y falla con 500
- Cambio: deshabilitar la ruta en producción (404) o exigir autenticación; validar el cuerpo para responder 400, no 500.
- Verificar: `GET` y `POST` a `/Account/Register` en el servidor de identidad.

## HAL-047 — Identidad sin encabezados y con grants antiguos
- Cambio: agregar HSTS, CSP y X-Frame-Options; quitar `implicit` y `password` de los grants anunciados.
```csharp
app.UseHsts();
app.Use(async (c, n) => { c.Response.Headers["X-Frame-Options"]="DENY";
  c.Response.Headers["Content-Security-Policy"]="default-src 'self'"; await n(); });
```
- Verificar: `/.well-known/openid-configuration` no debe listar `implicit` ni `password`.

## HAL-034 — CORS `*`
- Cambio: en API Management, política `cors` solo con el origen del sitio.
```xml
<cors allow-credentials="false"><allowed-origins>
  <origin>https://proud-river-0dbcd9e0f.5.azurestaticapps.net</origin></allowed-origins>
  <allowed-methods><method>GET</method><method>POST</method><method>PATCH</method></allowed-methods>
  <allowed-headers><header>*</header></allowed-headers></cors>
```
- Verificar: una petición OPTIONS con `Origin` ajeno no debe devolver `Access-Control-Allow-Origin: *`.

## HAL-057 — Encabezados de seguridad en las APIs (prioridad baja; separado de HAL-035)
- Estado (IT-18): HAL-035 (el sitio) quedó verificado. Falta solo backend: ninguna respuesta de las APIs trae nosniff ni HSTS, y todas traen X-Powered-By.
- Sitio (`staticwebapp.config.json`):
```json
{ "globalHeaders": { "X-Content-Type-Options": "nosniff",
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains" } }
```
- APIs: política `set-header` en API Management y quitar `X-Powered-By`.
```xml
<outbound><set-header name="X-Content-Type-Options" exists-action="override"><value>nosniff</value></set-header>
<set-header name="Strict-Transport-Security" exists-action="override"><value>max-age=31536000</value></set-header>
<set-header name="X-Powered-By" exists-action="delete" /></outbound>
```
- Verificar: `npx playwright test --project=publico -g "HAL-057"`, o cualquier respuesta de la API debe traer `nosniff` y HSTS.

## HAL-033 — Refresh token y datos personales en sessionStorage
- Cambio: no guardar el refresh token en el navegador; usar cookie `HttpOnly; Secure; SameSite=Strict` emitida por el servidor, y guardar solo lo mínimo.
- Verificar: tras iniciar sesión, `sessionStorage.authState` no debe contener `refreshToken`.

## HAL-011 — Nombre del alias «medfull-test-cus» (observación, prioridad baja)
- Aclarado por el equipo: /medfull y /medfull-test-cus son dos APIs de producción (esachs y atención domiciliaria). No es un ambiente de prueba.
- Opcional: renombrar el alias o documentar que ambos son producción. Sin cambio de código de la app.


## HAL-051 — Sentry con entorno «production» y muestreo de prueba
- Cambio: `environment` según el ambiente real y `tracesSampleRate` bajo (por ejemplo 0.1).
- Verificar: la configuración publicada no debe mostrar tasas de muestreo de 1.0.

## HAL-013, HAL-014, HAL-022 — Diseño y textos
- HAL-013: decidir si el dashboard cuenta desde la agenda; si es así, rotular «Total de la agenda».
- HAL-014: ocultar «Últimas Agendadas:» cuando diga «Sin agendas próximas».
- HAL-022: reemplazar el bloque azul vacío del login por imagen o texto de marca.
- Verificar: las capturas se repiten en la suite con sesión.

## HAL-056 — PATCH con ruta inexistente responde 500 y muestra el objeto
- Estado (IT-19): `/Users/Update/Self` ya responde 400 limpio. Falta `/Users/{id}`, que con una ruta inexistente sigue respondiendo 500 y devolviendo el objeto del usuario.
- Cambio: validar la ruta del parche en `/Users/{id}` y responder 400 con un mensaje corto; no devolver el objeto afectado.
- Verificar: `PATCH /Users/{id}` con `/NoExiste` debe responder 400 limpio, sin el objeto.
