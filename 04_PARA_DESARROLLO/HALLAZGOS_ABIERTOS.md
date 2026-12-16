# Hallazgos abiertos para corregir

Generado el 16/12/2026 desde `03_TESTING/datos` · última iteración **IT-16** (2026-12-16) sobre build index-CZWxMnP3 · 16 hallazgos activos.

Un hallazgo que corrigen dos equipos aparece en los dos. Las evidencias están en `03_TESTING/evidencias/`; el detalle completo y el historial, en el panel (`index.html`, sección Hallazgos).

| Quién corrige | Hallazgos | IDs |
|---|---|---|
| Servidor de identidad | 3 | HAL-041, HAL-046, HAL-047 |
| Backend (API) | 3 | HAL-053, HAL-033, HAL-042 |
| Infraestructura (Azure) | 3 | HAL-055, HAL-034, HAL-035 |
| Frontend | 10 | HAL-053, HAL-011, HAL-033, HAL-041, HAL-013, HAL-051, HAL-014, HAL-022, HAL-028, HAL-029 |

## Servidor de identidad

### HAL-041 · El código público del frontend trae el identityClientSecret

**Normal** · prioridad Alta · Impacto por confirmar · módulo Seguridad · detectado en IT-07 · corrigen: Servidor de identidad y Frontend

- **Qué se observó:** La configuración del bundle index-C8kCgWpM.js incluye identityClientSecret junto a adminUrl y medfullUrl. Cualquiera que abra la página puede leer la clave del cliente WebMedicClient, y el login la envía en cada inicio y renovación de sesión. Confirmado: la clave es pública. Por confirmar: qué permite por sí sola; el servidor anuncia client_credentials en sus metadatos, pero no se verificó si este cliente lo tiene habilitado. No se copió el valor ni se probó usarlo.
- **Por qué importa:** Una app que corre en el navegador no puede guardar secretos: cualquiera que abra la página lee la clave y puede presentarse como la aplicación ante el servidor de identidad. Si ese cliente admite client_credentials, la clave daría acceso a las APIs sin usuario; eso no se ha comprobado. Severidad Normal desde IT-08 por decisión del responsable del testing (QA); el secreto es del servidor de identidad de producción, así que vuelve a Crítica si se confirma client_credentials.
- **Qué hacer:** Servidor de identidad: convertir WebMedicClient en cliente público con authorization_code + PKCE y revisar si tiene client_credentials. Frontend: cambiar el login a ese flujo y quitar el secreto de la configuración. Después, rotar el secreto.
- **Última reprueba:** IT-16 (16/12/2026): Persiste: identityClientSecret sigue en la configuración publicada (valor no copiado). Suite (16/12): la prueba [HAL-041] falla.
- **Evidencias:** `EV-IT07-HAL-041_secreto_cliente_identidad.txt`, `EV-IT07-IDENTIDAD-03_registro_diagnostico.txt`, `EV-IT08-SEGURIDAD-01_build_encabezados_identidad.txt`, `EV-IT15-SUITE-01_resultados.txt`, `EV-IT15-SEGURIDAD-02_build_y_sesion.txt`, `EV-IT16-SEGURIDAD-01_build_encabezados_y_codigo.txt`, `EV-IT16-SUITE-01_resultados.txt`
- **Prueba automática:** `modulos/publico/identidad.spec.ts:15` — Falla en IT-16. Para repetirla: `npx playwright test -g "HAL-041"` (PowerShell, en `03_TESTING\pruebas`)

### HAL-046 · El registro público del servidor de identidad está roto y abierto

**Normal** · prioridad Alta · Confirmado · módulo Seguridad · detectado en IT-07

- **Qué se observó:** https://dsalud-identity-prod.azurewebsites.net/Account/Register es una plantilla de 2018 pública. Su formulario responde 415, por lo que el registro web no funciona; detrás, el mismo endpoint acepta JSON sin sesión ni antiforgery y responde 500 «error when registering» ante datos vacíos. No se ve CAPTCHA ni límites.
- **Por qué importa:** Hay un endpoint público que crea usuarios sin CAPTCHA ni sesión. Hoy falla con error 500; si se arregla tal como está, quedaría abierto a registros automáticos.
- **Qué hacer:** Quitar la página de registro si no se usa; si el registro de pacientes debe existir, protegerlo con CAPTCHA validado en el backend, límites por correo y origen, validación con 400 y verificación de correo.
- **Última reprueba:** IT-16 (16/12/2026): Persiste: GET /Account/Register responde 200 y un POST con JSON vacío responde 500 (no se creó ninguna cuenta). Suite (16/12): la prueba [HAL-046] falla (GET /Account/Register 200).
- **Evidencias:** `EV-IT07-IDENTIDAD-01_registro_publico.png`, `EV-IT07-IDENTIDAD-02_registro_error_415.png`, `EV-IT07-IDENTIDAD-03_registro_diagnostico.txt`, `EV-IT15-SUITE-01_resultados.txt`, `EV-IT16-SEGURIDAD-01_build_encabezados_y_codigo.txt`, `EV-IT16-SUITE-01_resultados.txt`
- **Prueba automática:** `modulos/publico/identidad.spec.ts:28` — Falla en IT-16. Para repetirla: `npx playwright test -g "HAL-046"` (PowerShell, en `03_TESTING\pruebas`)

### HAL-047 · El servidor de identidad no tiene encabezados de seguridad y acepta flujos antiguos

**Normal** · prioridad Media · Confirmado · módulo Seguridad · detectado en IT-07

- **Qué se observó:** dsalud-identity-prod responde sin Strict-Transport-Security, Content-Security-Policy ni X-Frame-Options, expone X-Powered-By: ASP.NET y Kestrel, usa jQuery 2.2.0 y Bootstrap 3.3.7, y anuncia los flujos implicit y password (desaconsejados). La cookie de TempData no es Secure ni HttpOnly.
- **Por qué importa:** El servidor que entrega las sesiones de todos los usuarios no tiene las protecciones básicas del navegador y mantiene flujos de login que las guías actuales desaconsejan.
- **Qué hacer:** Agregar HSTS, CSP y frame-ancestors, quitar X-Powered-By, actualizar o quitar las librerías de la plantilla y deshabilitar implicit y password si ningún cliente los necesita.
- **Última reprueba:** IT-16 (16/12/2026): Persiste: el servidor de identidad sigue sin HSTS, CSP ni X-Frame-Options, con X-Powered-By: ASP.NET y los grants implicit y password habilitados. Suite (16/12): la prueba [HAL-047] falla (encabezados faltantes, flujos implicit y password).
- **Evidencias:** `EV-IT07-IDENTIDAD-03_registro_diagnostico.txt`, `EV-IT15-SUITE-01_resultados.txt`, `EV-IT16-SEGURIDAD-01_build_encabezados_y_codigo.txt`, `EV-IT16-SUITE-01_resultados.txt`
- **Prueba automática:** `modulos/publico/identidad.spec.ts:35` — Falla en IT-16. Para repetirla: `npx playwright test -g "HAL-047"` (PowerShell, en `03_TESTING\pruebas`)


## Backend (API)

### HAL-053 · Preferencias ya no guarda: la app envía el perfil a Users/{id}/Test y la API lo rechaza (403 con el médico en IT-15, 400 en IT-16)

**Alta** · prioridad Alta · Confirmado · módulo Preferencias · detectado en IT-15 · corrigen: Frontend y Backend (API)

- **Qué se observó:** El build index-CXBUKIJD (11/12/2026, 18:21) cambió updateProfile: ahora guarda el perfil con PATCH /admin/v2/api/Users/{id}/Test en vez de PATCH /Users/{id}. Con la cuenta de prueba del médico, ese endpoint responde 403 con cuerpo vacío a cualquier cambio, incluso a uno inofensivo (el mismo valor de IsNotificationSoundActive) y a uno que solo toca /CreatedAt, mientras la misma sesión lee al usuario sin problema (GET 200). En Configuración > Preferencias, al tocar «Sonido en notificaciones» aparece «No se pudo actualizar el perfil. Intenta nuevamente.» y el interruptor queda como estaba: ninguna preferencia se puede guardar. updateProfile es también la función de Información personal (nombre, foto, firma, código de ficha, zona horaria), que no se probó para no escribir datos personales. En IT-07 el mismo cambio respondía 200 con «Perfil se actualizó correctamente.».
- **Por qué importa:** Es una regresión del build del 11/12: un cambio de endpoint dejó al médico sin poder guardar sus preferencias y, probablemente, su perfil (nombre, foto, firma). Además, el 403 en todo impide comprobar si el endpoint nuevo corrige HAL-042.
- **Qué hacer:** Volver al endpoint anterior (PATCH /Users/{id}) o habilitar /Users/{id}/Test para el rol del médico, y confirmar si /Users/{id}/Test es el endpoint definitivo del perfil (medfullTestUrl no es el problema: es el backend de prueba de HAL-011). Antes de publicar un cambio de endpoint, probar con la cuenta del médico «cambiar el sonido y revertirlo» (prueba [HAL-053] de la suite). Mantener en la API el rechazo de campos de auditoría (HAL-042) en el endpoint definitivo.
- **Última reprueba:** IT-16 (16/12/2026): Persiste: updateProfile sigue enviando PATCH /Users/{id}/Test. Con el facilitador responde 400 (con el médico, 403 en IT-15) y la app muestra «No se pudo actualizar el perfil. Intenta nuevamente.»; el interruptor no cambia. Suite con escrituras (16/12): la prueba [HAL-053] falla con la sesión del médico: PATCH /Users/{id}/Test responde 400 y el aviso «No se pudo actualizar el perfil». IT-16 Auditoría (16/12, 09:40): el mismo cuerpo y token en PATCH /Users/{id} responde 200 y en /Users/{id}/Test responde 400 con cualquier cambio válido (también con [] y con otro campo); no es error de la cuenta ni del cuerpo.
- **Evidencias:** `EV-IT15-REVISION_HAL053-01_preferencias_no_guarda.png`, `EV-IT15-ESCRITURAS-01_registro.txt`, `EV-IT15-SEGURIDAD-01_build_y_endpoint.txt`, `EV-IT15-SUITE-01_resultados.txt`, `EV-IT15-ESCRITURA_PREF-01_sonido_cambiado.png`, `EV-IT15-ESCRITURAS-02_suite.txt`, `EV-IT15-ESCRITURAS-03_segunda_reprueba.txt`, `EV-IT16-SEGURIDAD-01_build_encabezados_y_codigo.txt`, `EV-IT16-PREFERENCIAS-01_facilitador_guardado.png`, `EV-IT16-SUITE-01_resultados.txt`, `EV-IT16-AUDITORIA-01_descartar_error_propio.txt`
- **Prueba automática:** `modulos/escrituras/escrituras.spec.ts:228` — Falla en IT-16. Para repetirla: `powershell -ExecutionPolicy Bypass -File .\ejecutar_pruebas.ps1 -Escrituras -Solo "HAL-053"` (PowerShell, en `03_TESTING\pruebas`)

### HAL-033 · La sesión completa (tokens y datos personales) queda en sessionStorage

**Normal** · prioridad Alta · Confirmado · módulo Seguridad · detectado en IT-05 · corrigen: Frontend y Backend (API)

- **Qué se observó:** sessionStorage.authState guarda el accessToken (JWT de 24 h), el refreshToken y datos del usuario: documento de identidad, fecha de nacimiento, género y correo. Cualquier script de la página puede leerlos y renovar la sesión fuera del navegador.
- **Por qué importa:** Cualquier script que corra en la página puede copiar el token y el refresh token y seguir usando la sesión desde otro equipo. También deja expuestos datos personales del usuario.
- **Qué hacer:** Dejar el refresh token fuera del alcance de scripts (cookie HttpOnly, Secure y SameSite emitida por el backend, o un backend-for-frontend), acortar la vida del access token y no guardar datos personales que la interfaz no necesita.
- **Última reprueba:** IT-16 (16/12/2026): Persiste: sessionStorage.authState conserva el refresh token (persistAuthState, build index-CZWxMnP3). Suite con el médico (16/12): CP-038 [HAL-033] falla; sessionStorage guarda campos legibles (refresh token y datos personales).
- **Evidencias:** `EV-IT05-SESION-01_estructura_authState.txt`, `EV-IT15-SUITE-01_resultados.txt`, `EV-IT15-SEGURIDAD-02_build_y_sesion.txt`, `EV-IT16-SEGURIDAD-01_build_encabezados_y_codigo.txt`, `EV-IT16-SUITE-01_resultados.txt`
- **Prueba automática:** `modulos/doctor/sesion.spec.ts:19` — Falla en IT-16. Para repetirla: `npx playwright test -g "HAL-033"` (PowerShell, en `03_TESTING\pruebas`)

### HAL-042 · La API de usuarios acepta cambiar campos de auditoría (CreatedAt)

**Normal** · prioridad Alta · Confirmado · módulo Seguridad · detectado en IT-07

- **Qué se observó:** PATCH /admin/v2/api/Users/{id} acepta JSON Patch sobre cualquier ruta: un cambio que mezcla un campo permitido (IsNotificationSoundActive) y uno de auditoría (CreatedAt) respondió 200 y CreatedAt quedó en 1999-12-31. Se restauró. No se probaron roles, identificadores ni membresías, que podrían estar igual de expuestos.
- **Por qué importa:** El backend aplica cualquier cambio que el usuario envíe sobre su propio registro, incluso en campos que solo el sistema debería tocar. Si lo mismo vale para roles o membresías, un usuario podría darse permisos; eso no se probó.
- **Qué hacer:** Aplicar en el backend una lista blanca de rutas editables por el titular; rechazar completo un patch con rutas prohibidas (auditoría, identidad, roles, membresías) y probarlo con una prueba automática del equipo. Aplicarlo en el endpoint que use la app; si /Users/{id}/Test es el definitivo, cerrar también /Users/{id}, que sigue aceptando CreatedAt. Opciones, de la más a la menos recomendable: (1) lista blanca o DTO de solo los campos editables, rechazando completo el patch si trae cualquier otra ruta (400 o 403), también si solo trae esa; (2) además, en el acceso a datos, dejar los campos de auditoría como no actualizables (que ningún endpoint pueda escribirlos aunque falle la validación); (3) una política de la puerta de entrada (API Management) que bloquee esas rutas, solo como parche. Un único endpoint para guardar el perfil.
- **Última reprueba:** IT-16 (16/12/2026): Persiste: con la cuenta del facilitador, PATCH /admin/v2/api/Users/{id} replace /CreatedAt con el mismo valor responde 200 (no se cambió ningún dato; el cambio real se demostró en IT-15). PATCH …/Users/{id}/Test responde 400. Suite con escrituras (16/12): la prueba [HAL-042] falla: el PATCH cambió CreatedAt en Users/{id} (200, incluso enviado solo) y se restauró; Users/{id}/Test responde 400.
- **Evidencias:** `EV-IT07-ESCRITURAS-01_registro.txt`, `EV-IT09-ESCRITURAS-01_registro.txt`, `EV-IT10-ESCRITURAS-01_registro.txt`, `EV-IT11-ESCRITURAS-01_registro.txt`, `EV-IT12-ESCRITURAS-01_registro.txt`, `EV-IT13-ESCRITURAS-01_registro.txt`, `EV-IT13-ESCRITURAS-02_suite.txt`, `EV-IT14-ESCRITURAS-01_registro.txt`, `EV-IT14-SEGURIDAD-01_build_encabezados.txt`, `EV-IT15-ESCRITURAS-01_registro.txt`, `EV-IT15-SEGURIDAD-01_build_y_endpoint.txt`, `EV-IT15-ESCRITURAS-03_segunda_reprueba.txt`, `EV-IT15-ESCRITURAS-02_suite.txt`, `EV-IT15-SUITE-01_resultados.txt`, `EV-IT15-SEGURIDAD-02_build_y_sesion.txt`, `EV-IT16-SEGURIDAD-01_build_encabezados_y_codigo.txt`, `EV-IT16-SUITE-01_resultados.txt`
- **Prueba automática:** `modulos/escrituras/escrituras.spec.ts:176` — Falla en IT-16. Para repetirla: `powershell -ExecutionPolicy Bypass -File .\ejecutar_pruebas.ps1 -Escrituras -Solo "HAL-042"` (PowerShell, en `03_TESTING\pruebas`)


## Infraestructura (Azure)

### HAL-055 · El host del Chat (dsalud-comm-prod.azurewebsites.net) no existe

**Alta** · prioridad Alta · Confirmado · módulo Chat · detectado en IT-16

- **Qué se observó:** Con la CSP corregida (HAL-052), el navegador llega a pedir GET https://dsalud-comm-prod.azurewebsites.net/Chat/User/{id}/Windows y falla con net::ERR_NAME_NOT_RESOLVED; desde Node la resolución también falla (ENOTFOUND). Otros hosts del mismo grupo sí resuelven (dsalud-identity-prod, dsalud-ntf-prod, dsalud-files-prod). El Chat muestra la lista vacía («No hay pacientes para mostrar») y no se pueden abrir conversaciones. Probado el 16/12/2026 desde la red del tester, con el facilitador, build index-CZWxMnP3.
- **Por qué importa:** En producción el Chat no puede funcionar sin importar la CSP: ninguna conversación se puede abrir, y el panel reintenta pidiendo un host inexistente.
- **Qué hacer:** Confirmar la URL real del servicio de comunicaciones (communicationUrl en la configuración publicada) y corregirla o publicar el servicio con ese nombre; hasta entonces ocultar el Chat o mostrar un mensaje claro. Verificar: GET {communicationUrl}/Chat/User/{id}/Windows debe responder 200/401, no error de DNS.
- **Evidencias:** `EV-IT16-CHAT-01_facilitador_chat.png`, `EV-IT16-SEGURIDAD-01_build_encabezados_y_codigo.txt`, `EV-IT16-AUDITORIA-01_descartar_error_propio.txt`

### HAL-034 · La API acepta peticiones de cualquier origen (CORS *)

**Menor** · prioridad Media · Confirmado · módulo Seguridad · detectado en IT-05

- **Qué se observó:** Las respuestas y el preflight de dsaludprod.azure-api.net devuelven Access-Control-Allow-Origin: * y autorizan el encabezado authorization para un origen ajeno. Como la sesión usa tokens Bearer y no cookies, un sitio ajeno solo puede llamar a la API si obtiene el token (ver HAL-033).
- **Qué hacer:** Restringir CORS en API Management a los orígenes de la aplicación (QA y producción).
- **Última reprueba:** IT-16 (16/12/2026): Persiste: OPTIONS con un Origin ajeno responde 200 con Access-Control-Allow-Origin: * y permite el encabezado authorization. Suite (16/12): la prueba [HAL-034] falla (Access-Control-Allow-Origin: *).
- **Evidencias:** `EV-IT05-SEGURIDAD-01_encabezados_http.txt`, `EV-IT15-SUITE-01_resultados.txt`, `EV-IT16-SEGURIDAD-01_build_encabezados_y_codigo.txt`, `EV-IT16-SUITE-01_resultados.txt`
- **Prueba automática:** `modulos/publico/seguridad.spec.ts:51` — Falla en IT-16. Para repetirla: `npx playwright test -g "HAL-034"` (PowerShell, en `03_TESTING\pruebas`)

### HAL-035 · Respuestas de error del sitio y de la API sin nosniff ni HSTS

**Menor** · prioridad Baja · Confirmado · módulo Seguridad · detectado en IT-05

- **Qué se observó:** index.html, JS y CSS traen X-Content-Type-Options: nosniff y HSTS, pero las respuestas 404 del sitio (recurso inexistente, favicon) y las de la API no los traen. La API además expone X-Powered-By: ASP.NET y por http:// responde 404 en vez de redirigir.
- **Qué hacer:** Aplicar nosniff (y HSTS) también a las respuestas de error del sitio y en una política global de API Management; quitar X-Powered-By.
- **Última reprueba:** IT-16 (16/12/2026): Persiste: el 404 del sitio y el de la API siguen sin X-Content-Type-Options ni Strict-Transport-Security; la API sigue enviando X-Powered-By: ASP.NET. Suite (16/12): la prueba [HAL-035] falla (respuestas de error sin nosniff).
- **Evidencias:** `EV-IT05-SEGURIDAD-01_encabezados_http.txt`, `EV-IT15-SUITE-01_resultados.txt`, `EV-IT15-SEGURIDAD-02_build_y_sesion.txt`, `EV-IT16-SEGURIDAD-01_build_encabezados_y_codigo.txt`, `EV-IT16-SUITE-01_resultados.txt`
- **Prueba automática:** `modulos/publico/seguridad.spec.ts:40` — Falla en IT-16. Para repetirla: `npx playwright test -g "HAL-035"` (PowerShell, en `03_TESTING\pruebas`)


## Frontend

### HAL-053 · Preferencias ya no guarda: la app envía el perfil a Users/{id}/Test y la API lo rechaza (403 con el médico en IT-15, 400 en IT-16)

**Alta** · prioridad Alta · Confirmado · módulo Preferencias · detectado en IT-15 · corrigen: Frontend y Backend (API)

- **Qué se observó:** El build index-CXBUKIJD (11/12/2026, 18:21) cambió updateProfile: ahora guarda el perfil con PATCH /admin/v2/api/Users/{id}/Test en vez de PATCH /Users/{id}. Con la cuenta de prueba del médico, ese endpoint responde 403 con cuerpo vacío a cualquier cambio, incluso a uno inofensivo (el mismo valor de IsNotificationSoundActive) y a uno que solo toca /CreatedAt, mientras la misma sesión lee al usuario sin problema (GET 200). En Configuración > Preferencias, al tocar «Sonido en notificaciones» aparece «No se pudo actualizar el perfil. Intenta nuevamente.» y el interruptor queda como estaba: ninguna preferencia se puede guardar. updateProfile es también la función de Información personal (nombre, foto, firma, código de ficha, zona horaria), que no se probó para no escribir datos personales. En IT-07 el mismo cambio respondía 200 con «Perfil se actualizó correctamente.».
- **Por qué importa:** Es una regresión del build del 11/12: un cambio de endpoint dejó al médico sin poder guardar sus preferencias y, probablemente, su perfil (nombre, foto, firma). Además, el 403 en todo impide comprobar si el endpoint nuevo corrige HAL-042.
- **Qué hacer:** Volver al endpoint anterior (PATCH /Users/{id}) o habilitar /Users/{id}/Test para el rol del médico, y confirmar si /Users/{id}/Test es el endpoint definitivo del perfil (medfullTestUrl no es el problema: es el backend de prueba de HAL-011). Antes de publicar un cambio de endpoint, probar con la cuenta del médico «cambiar el sonido y revertirlo» (prueba [HAL-053] de la suite). Mantener en la API el rechazo de campos de auditoría (HAL-042) en el endpoint definitivo.
- **Última reprueba:** IT-16 (16/12/2026): Persiste: updateProfile sigue enviando PATCH /Users/{id}/Test. Con el facilitador responde 400 (con el médico, 403 en IT-15) y la app muestra «No se pudo actualizar el perfil. Intenta nuevamente.»; el interruptor no cambia. Suite con escrituras (16/12): la prueba [HAL-053] falla con la sesión del médico: PATCH /Users/{id}/Test responde 400 y el aviso «No se pudo actualizar el perfil». IT-16 Auditoría (16/12, 09:40): el mismo cuerpo y token en PATCH /Users/{id} responde 200 y en /Users/{id}/Test responde 400 con cualquier cambio válido (también con [] y con otro campo); no es error de la cuenta ni del cuerpo.
- **Evidencias:** `EV-IT15-REVISION_HAL053-01_preferencias_no_guarda.png`, `EV-IT15-ESCRITURAS-01_registro.txt`, `EV-IT15-SEGURIDAD-01_build_y_endpoint.txt`, `EV-IT15-SUITE-01_resultados.txt`, `EV-IT15-ESCRITURA_PREF-01_sonido_cambiado.png`, `EV-IT15-ESCRITURAS-02_suite.txt`, `EV-IT15-ESCRITURAS-03_segunda_reprueba.txt`, `EV-IT16-SEGURIDAD-01_build_encabezados_y_codigo.txt`, `EV-IT16-PREFERENCIAS-01_facilitador_guardado.png`, `EV-IT16-SUITE-01_resultados.txt`, `EV-IT16-AUDITORIA-01_descartar_error_propio.txt`
- **Prueba automática:** `modulos/escrituras/escrituras.spec.ts:228` — Falla en IT-16. Para repetirla: `powershell -ExecutionPolicy Bypass -File .\ejecutar_pruebas.ps1 -Escrituras -Solo "HAL-053"` (PowerShell, en `03_TESTING\pruebas`)

### HAL-011 · El frontend usa dos rutas de la API en producción, una llamada «test»

**Normal** · prioridad Alta · Confirmado · módulo Global · detectado en IT-03

- **Qué se observó:** En la misma sesión, el dashboard llama a /medfull/v2/api/MedicalCares/GetAgendaForDisplay y la Agenda a /medfull-test-cus/v2/api/.../AttendToday. El token lo emite dsalud-identity-prod y el chat apunta a dsalud-comm-prod. No queda claro con qué datos trabaja el ambiente. Aclaración IT-16: ambas rutas (/medfull/v2 y /medfull-test-cus/v2) están en el mismo servidor de producción (dsaludprod.azure-api.net); el equipo indica que no existe ambiente de desarrollo ni QA.
- **Por qué importa:** En QA, parte de la app lee y escribe en el backend de producción. Los resultados de las pruebas no muestran un solo ambiente y una acción de prueba puede tocar datos reales.
- **Qué hacer:** Usar una sola ruta de la API para todas las llamadas del frontend, o renombrar «medfull-test-cus» si es en realidad producción; documentar contra qué datos trabaja cada ambiente.
- **Última reprueba:** IT-16 (16/12/2026): Persiste: medfullUrl y medfullTestUrl siguen en el código y apuntan al mismo servidor (dsaludprod.azure-api.net); ExamTypes, VideoRoom y updateProfile usan la ruta «medfull-test-cus». El desarrollador aclara que no existe ambiente de desarrollo ni QA, solo producción: el problema pasa a ser que una ruta se llama «test» y funciona como producción (código, build index-CZWxMnP3). Suite con el médico (16/12, 12:15): CP-027 sigue fallando; medfull y medfull-test-cus, ambos en producción.
- **Evidencias:** `EV-IT03-RED-01_backends_y_credenciales.txt`, `EV-IT15-SUITE-01_resultados.txt`, `EV-IT15-RED-01_recorrido_medico.txt`, `EV-IT15-SEGURIDAD-02_build_y_sesion.txt`, `EV-IT16-SEGURIDAD-01_build_encabezados_y_codigo.txt`, `EV-IT16-SUITE-01_resultados.txt`
- **Prueba automática:** `modulos/doctor/global.spec.ts:22` — Falla en IT-16. Para repetirla: `npx playwright test -g "HAL-011"` (PowerShell, en `03_TESTING\pruebas`)

### HAL-033 · La sesión completa (tokens y datos personales) queda en sessionStorage

**Normal** · prioridad Alta · Confirmado · módulo Seguridad · detectado en IT-05 · corrigen: Frontend y Backend (API)

- **Qué se observó:** sessionStorage.authState guarda el accessToken (JWT de 24 h), el refreshToken y datos del usuario: documento de identidad, fecha de nacimiento, género y correo. Cualquier script de la página puede leerlos y renovar la sesión fuera del navegador.
- **Por qué importa:** Cualquier script que corra en la página puede copiar el token y el refresh token y seguir usando la sesión desde otro equipo. También deja expuestos datos personales del usuario.
- **Qué hacer:** Dejar el refresh token fuera del alcance de scripts (cookie HttpOnly, Secure y SameSite emitida por el backend, o un backend-for-frontend), acortar la vida del access token y no guardar datos personales que la interfaz no necesita.
- **Última reprueba:** IT-16 (16/12/2026): Persiste: sessionStorage.authState conserva el refresh token (persistAuthState, build index-CZWxMnP3). Suite con el médico (16/12): CP-038 [HAL-033] falla; sessionStorage guarda campos legibles (refresh token y datos personales).
- **Evidencias:** `EV-IT05-SESION-01_estructura_authState.txt`, `EV-IT15-SUITE-01_resultados.txt`, `EV-IT15-SEGURIDAD-02_build_y_sesion.txt`, `EV-IT16-SEGURIDAD-01_build_encabezados_y_codigo.txt`, `EV-IT16-SUITE-01_resultados.txt`
- **Prueba automática:** `modulos/doctor/sesion.spec.ts:19` — Falla en IT-16. Para repetirla: `npx playwright test -g "HAL-033"` (PowerShell, en `03_TESTING\pruebas`)

### HAL-041 · El código público del frontend trae el identityClientSecret

**Normal** · prioridad Alta · Impacto por confirmar · módulo Seguridad · detectado en IT-07 · corrigen: Servidor de identidad y Frontend

- **Qué se observó:** La configuración del bundle index-C8kCgWpM.js incluye identityClientSecret junto a adminUrl y medfullUrl. Cualquiera que abra la página puede leer la clave del cliente WebMedicClient, y el login la envía en cada inicio y renovación de sesión. Confirmado: la clave es pública. Por confirmar: qué permite por sí sola; el servidor anuncia client_credentials en sus metadatos, pero no se verificó si este cliente lo tiene habilitado. No se copió el valor ni se probó usarlo.
- **Por qué importa:** Una app que corre en el navegador no puede guardar secretos: cualquiera que abra la página lee la clave y puede presentarse como la aplicación ante el servidor de identidad. Si ese cliente admite client_credentials, la clave daría acceso a las APIs sin usuario; eso no se ha comprobado. Severidad Normal desde IT-08 por decisión del responsable del testing (QA); el secreto es del servidor de identidad de producción, así que vuelve a Crítica si se confirma client_credentials.
- **Qué hacer:** Servidor de identidad: convertir WebMedicClient en cliente público con authorization_code + PKCE y revisar si tiene client_credentials. Frontend: cambiar el login a ese flujo y quitar el secreto de la configuración. Después, rotar el secreto.
- **Última reprueba:** IT-16 (16/12/2026): Persiste: identityClientSecret sigue en la configuración publicada (valor no copiado). Suite (16/12): la prueba [HAL-041] falla.
- **Evidencias:** `EV-IT07-HAL-041_secreto_cliente_identidad.txt`, `EV-IT07-IDENTIDAD-03_registro_diagnostico.txt`, `EV-IT08-SEGURIDAD-01_build_encabezados_identidad.txt`, `EV-IT15-SUITE-01_resultados.txt`, `EV-IT15-SEGURIDAD-02_build_y_sesion.txt`, `EV-IT16-SEGURIDAD-01_build_encabezados_y_codigo.txt`, `EV-IT16-SUITE-01_resultados.txt`
- **Prueba automática:** `modulos/publico/identidad.spec.ts:15` — Falla en IT-16. Para repetirla: `npx playwright test -g "HAL-041"` (PowerShell, en `03_TESTING\pruebas`)

### HAL-013 · La tarjeta «Disponibilidad» del dashboard cuenta horas agendadas

**Normal** · prioridad Media · Confirmado · módulo Dashboard · detectado en IT-03

- **Qué se observó:** Total y Nuevos vienen de TotalCount y NewCount de GetAgendaForDisplay, el endpoint de las horas agendadas; no reflejan los bloques de disponibilidad.
- **Qué hacer:** Alimentar la tarjeta desde Availabilities o renombrarla y explicar qué cuentan Total y Nuevos.
- **Última reprueba:** IT-16 (16/12/2026): No probado: requiere la sesión del médico (vencida); el texto «Ver Calendario»/«Ver Disponibilidad» sigue en el código. Pendiente de la corrida con el médico. Dashboard del médico (suite, 16/12): sigue mostrando «6 Total» y «0 Nuevos» en la tarjeta de Disponibilidad (EV-IT16-DASHBOARD-01_tarjetas.png). Sin cambios respecto de IT-15; el origen de los números sigue sin contrastarse con la agenda.
- **Evidencias:** `EV-IT03-DASHBOARD-01_tarjetas.png`, `EV-IT03-RED-01_backends_y_credenciales.txt`, `EV-IT14-REVISION_HAL013-01_dashboard_tarjetas.png`, `EV-IT15-DASHBOARD-01_tarjetas.png`, `EV-IT15-RED-01_recorrido_medico.txt`, `EV-IT15-DASHBOARD-02_tarjetas_chat_sin_servicio.png`, `EV-IT16-SUITE-01_resultados.txt`, `EV-IT16-DASHBOARD-01_tarjetas.png`

### HAL-051 · Sentry del frontend de QA se identifica como producción y envía métricas de ejemplo

**Menor** · prioridad Media · Confirmado · módulo Seguridad · detectado en IT-12

- **Qué se observó:** El build index-nzmrJDJm (03/12/2026) inicializa Sentry (sentry.io, proyecto 1390103) con environment "production" aunque se publica en QA. Envía en cada carga tres métricas fijas de ejemplo (button_click = 1, page_load_time = 150, response_time = 200), se vio el envío a sentry.io/api/1390103/envelope. Además activa la grabación de sesiones (Replay) en el 10 % de las sesiones, la captura de la consola (log, warn y error), tracing y profiling al 10 %. Replay usa el enmascarado por defecto (textos, campos y medios tapados). No se había visto en builds anteriores (el código creció de 1,29 MB a 1,62 MB).
- **Por qué importa:** Los errores y métricas de QA quedan mezclados con los de producción en Sentry, y las métricas fijas no miden nada (ensucian paneles y alertas). La grabación de sesiones y la captura de consola envían a un tercero información de una aplicación médica: el enmascarado por defecto la reduce, pero el alcance debe ser una decisión explícita y documentada, sobre todo en la Ficha clínica.
- **Qué hacer:** Tomar environment de la configuración de cada ambiente (qa, staging, production). Quitar las métricas de ejemplo. Decidir si se necesita la grabación de sesiones en una app con datos de salud; si se mantiene, dejar explícito el enmascarado (maskAllText, maskAllInputs, blockAllMedia), excluir la Ficha clínica y documentarlo. Limitar la captura de consola a errores.
- **Última reprueba:** IT-16 (16/12/2026): Persiste: Sentry se inicia con environment «production», las tres métricas de ejemplo siguen en el código y los muestreos son 0,1. El envío a sentry.io ahora responde 200 (ver HAL-052). Suite (16/12): la prueba [HAL-051] falla.
- **Evidencias:** `EV-IT12-SEGURIDAD-01_build_encabezados.txt`, `EV-IT13-SEGURIDAD-01_build_encabezados.txt`, `EV-IT14-SEGURIDAD-01_build_encabezados.txt`, `EV-IT15-SUITE-01_resultados.txt`, `EV-IT15-SEGURIDAD-02_build_y_sesion.txt`, `EV-IT16-SEGURIDAD-01_build_encabezados_y_codigo.txt`, `EV-IT16-SUITE-01_resultados.txt`
- **Prueba automática:** `modulos/publico/identidad.spec.ts:49` — Falla en IT-16. Para repetirla: `npx playwright test -g "HAL-051"` (PowerShell, en `03_TESTING\pruebas`)

### HAL-014 · «Últimas Agendadas» muestra horas futuras y la imagen tapa el texto

**Menor** · prioridad Baja · Confirmado · módulo Dashboard · detectado en IT-03

- **Qué se observó:** La lista muestra las próximas horas, no las últimas. El estetoscopio de fondo queda encima de las fechas y del botón «Ver Agenda».
- **Qué hacer:** Cambiar a «Próximas horas» y llevar la imagen detrás del contenido.
- **Última reprueba:** IT-16 (16/12/2026): Persiste en el código: el texto «Últimas Agendadas:» y «Sin agendas próximas» siguen en el build index-CZWxMnP3; la superposición visual no se revisó (requiere el médico). Suite con el médico (16/12): la prueba [HAL-014] falla; la tarjeta Agenda dice «Últimas Agendadas:» junto a «Sin agendas próximas» (EV-IT16-DASHBOARD-01_tarjetas.png).
- **Evidencias:** `EV-IT03-DASHBOARD-01_tarjetas.png`, `EV-IT11-DASHBOARD-02_ultimas_agendadas.png`, `EV-IT12-DASHBOARD-02_ultimas_agendadas.png`, `EV-IT13-DASHBOARD-02_ultimas_agendadas.png`, `EV-IT15-SUITE-01_resultados.txt`, `EV-IT15-DASHBOARD-02_tarjetas_chat_sin_servicio.png`, `EV-IT16-SUITE-01_resultados.txt`, `EV-IT16-DASHBOARD-01_tarjetas.png`
- **Prueba automática:** `modulos/doctor/dashboard.spec.ts:24` — Falla en IT-16. Para repetirla: `npx playwright test -g "HAL-014"` (PowerShell, en `03_TESTING\pruebas`)

### HAL-022 · El panel derecho del login es un bloque azul vacío

**Trivial** · prioridad Baja · Confirmado · módulo Login · detectado en IT-03

- **Qué se observó:** La mitad derecha del login es un rectángulo azul sin imagen ni texto.
- **Qué hacer:** Agregar la imagen o el contenido previsto, o quitar el panel.
- **Última reprueba:** IT-16 (16/12/2026): Persiste: el panel derecho del login (676 px) sigue siendo un bloque azul sin imagen ni texto (build index-CZWxMnP3).
- **Evidencias:** `EV-IT03-LOGIN-01_credenciales_precargadas.png`, `EV-IT15-LOGIN-01_pagina_login.png`, `EV-IT15-RECUPERACION-01_pagina_recuperar_contrasena.png`, `EV-IT16-SEGURIDAD-01_build_encabezados_y_codigo.txt`, `EV-IT16-LOGIN-01_panel_derecho.png`

### HAL-028 · Disponibilidad del facilitador pide médico «para ver sus pacientes»

**Trivial** · prioridad Baja · Confirmado · módulo Disponibilidad · detectado en IT-04

- **Qué se observó:** Antes de elegir un médico, Calendario (Disponibilidad) muestra «Selecciona un médico para ver sus pacientes», el mismo texto de la Agenda, aunque esa vista muestra disponibilidad y no pacientes. Desde el build index-CZWxMnP3 el facilitador entra con su propia cuenta elegida por defecto; lo esperado es que no haya ningún médico elegido hasta que la persona lo seleccione.
- **Qué hacer:** No elegir ningún médico al entrar (quitar selectDefaultDoctor) o, si se mantiene, no elegir al propio facilitador; el texto del estado sin selección debe ser «Selecciona un médico para ver su disponibilidad».
- **Última reprueba:** IT-16 (16/12/2026): Cambió el comportamiento: el build index-CZWxMnP3 (15/12, 12:34 hora de Chile) agrega selectDefaultDoctor(): el facilitador entra con la primera fila de su lista ya elegida (su propia cuenta) en Disponibilidad y Agenda, y el mensaje «Selecciona un médico para ver sus pacientes» ya no aparece. Con ese médico elegido el calendario no muestra eventos. Se mantiene abierto: lo esperado es que ningún médico quede elegido al entrar y, si se mantiene la elección por defecto, no debe ser el propio facilitador (ver HAL-029); el texto debe decir «ver su disponibilidad». Reproducido con inicio de sesión real y en una ventana limpia. Suite (16/12): la prueba [HAL-028] pasa solo porque con el facilitador ya elegido el texto «pacientes» no aparece; no prueba que haya ningún médico elegido. Se ajustará la prueba cuando se decida el comportamiento.
- **Evidencias:** `EV-IT04-FACILITADOR-05_configuracion.png`, `EV-IT10-SEGURIDAD-01_build_codigo_encabezados.txt`, `EV-IT10-FACILITADOR-05_disponibilidad_sin_medico.png`, `EV-IT14-REVISION_HAL028-01_facilitador_disponibilidad_sin_medico.png`, `EV-IT15-SUITE-01_resultados.txt`, `EV-IT15-FACILITADOR-05_disponibilidad_sin_medico.png`, `EV-IT15-SEGURIDAD-02_build_y_sesion.txt`, `EV-IT16-SEGURIDAD-01_build_encabezados_y_codigo.txt`, `EV-IT16-FACILITADOR-05_agenda_medico_por_defecto.png`, `EV-IT16-SUITE-01_resultados.txt`
- **Prueba automática:** `modulos/facilitador/facilitador.spec.ts:106` — Pasa en IT-16. Para repetirla: `npx playwright test -g "HAL-028"` (PowerShell, en `03_TESTING\pruebas`)

### HAL-029 · El facilitador aparece en su propia lista de médicos

**Sin severidad** · prioridad Baja · Confirmado · módulo Agenda · detectado en IT-04

- **Qué se observó:** El panel de médicos de Agenda, Disponibilidad y Chat incluye la cuenta del propio facilitador («Facilitador Clinic») junto a los médicos que representa. Los botones de la lista no indican cuál está elegido a un lector de pantalla.
- **Qué hacer:** Confirmar si el facilitador debe aparecer; marcar el médico elegido con aria-pressed o aria-current.
- **Última reprueba:** IT-16 (16/12/2026): Persiste: el facilitador sigue apareciendo en su propia lista de médicos (y ahora queda elegido por defecto, ver HAL-028); las filas no exponen aria-pressed ni aria-current. Suite con el facilitador (16/12): la prueba [HAL-029] falla; la lista incluye al facilitador y no indica cuál está elegido.
- **Evidencias:** `EV-IT04-FACILITADOR-02_agenda_medico.png`, `EV-IT15-SUITE-01_resultados.txt`, `EV-IT16-SEGURIDAD-01_build_encabezados_y_codigo.txt`, `EV-IT16-SUITE-01_resultados.txt`
- **Prueba automática:** `modulos/facilitador/facilitador.spec.ts:119` — Falla en IT-16. Para repetirla: `npx playwright test -g "HAL-029"` (PowerShell, en `03_TESTING\pruebas`)
