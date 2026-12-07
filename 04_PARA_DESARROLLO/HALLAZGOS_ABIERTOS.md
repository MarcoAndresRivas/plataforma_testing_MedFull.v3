# Hallazgos abiertos para corregir

Generado el 07/12/2026 desde `03_TESTING/datos` · última iteración **IT-13** (2026-12-07) sobre build index-BzsN5qPE · 18 hallazgos activos.

Un hallazgo que corrigen dos equipos aparece en los dos. Las evidencias están en `03_TESTING/evidencias/`; el detalle completo y el historial, en el panel (`index.html`, sección Hallazgos).

| Quién corrige | Hallazgos | IDs |
|---|---|---|
| Servidor de identidad | 3 | HAL-041, HAL-046, HAL-047 |
| Backend (API) | 3 | HAL-026, HAL-033, HAL-042 |
| Infraestructura (Azure) | 3 | HAL-052, HAL-034, HAL-035 |
| Frontend | 12 | HAL-011, HAL-026, HAL-033, HAL-041, HAL-013, HAL-051, HAL-014, HAL-024, HAL-022, HAL-028, HAL-031, HAL-029 |

## Servidor de identidad

### HAL-041 · El código público del frontend trae el identityClientSecret

**Normal** · prioridad Alta · Impacto por confirmar · módulo Seguridad · detectado en IT-07 · corrigen: Servidor de identidad y Frontend

- **Qué se observó:** La configuración del bundle index-C8kCgWpM.js incluye identityClientSecret junto a adminUrl y medfullUrl. Cualquiera que abra la página puede leer la clave del cliente WebMedicClient, y el login la envía en cada inicio y renovación de sesión. Confirmado: la clave es pública. Por confirmar: qué permite por sí sola; el servidor anuncia client_credentials en sus metadatos, pero no se verificó si este cliente lo tiene habilitado. No se copió el valor ni se probó usarlo.
- **Por qué importa:** Una app que corre en el navegador no puede guardar secretos: cualquiera que abra la página lee la clave y puede presentarse como la aplicación ante el servidor de identidad. Si ese cliente admite client_credentials, la clave daría acceso a las APIs sin usuario; eso no se ha comprobado. Severidad Normal desde IT-08 por decisión del responsable del testing (QA); el secreto es del servidor de identidad de producción, así que vuelve a Crítica si se confirma client_credentials.
- **Qué hacer:** Servidor de identidad: convertir WebMedicClient en cliente público con authorization_code + PKCE y revisar si tiene client_credentials. Frontend: cambiar el login a ese flujo y quitar el secreto de la configuración. Después, rotar el secreto.
- **Última reprueba:** IT-13 (07/12/2026): Persiste: el build nuevo sigue publicando identityClientSecret con valor (prueba [HAL-041]; valor no copiado).
- **Evidencias:** `EV-IT07-HAL-041_secreto_cliente_identidad.txt`, `EV-IT07-IDENTIDAD-03_registro_diagnostico.txt`, `EV-IT08-SEGURIDAD-01_build_encabezados_identidad.txt`
- **Prueba automática:** `modulos/publico/identidad.spec.ts:15` — Falla en IT-13. Para repetirla: `npx playwright test -g "HAL-041"` (PowerShell, en `03_TESTING\pruebas`)

### HAL-046 · El registro público del servidor de identidad está roto y abierto

**Normal** · prioridad Alta · Confirmado · módulo Seguridad · detectado en IT-07

- **Qué se observó:** https://dsalud-identity-prod.azurewebsites.net/Account/Register es una plantilla de 2018 pública. Su formulario responde 415, por lo que el registro web no funciona; detrás, el mismo endpoint acepta JSON sin sesión ni antiforgery y responde 500 «error when registering» ante datos vacíos. No se ve CAPTCHA ni límites.
- **Por qué importa:** Hay un endpoint público que crea usuarios sin CAPTCHA ni sesión. Hoy falla con error 500; si se arregla tal como está, quedaría abierto a registros automáticos.
- **Qué hacer:** Quitar la página de registro si no se usa; si el registro de pacientes debe existir, protegerlo con CAPTCHA validado en el backend, límites por correo y origen, validación con 400 y verificación de correo.
- **Última reprueba:** IT-13 (07/12/2026): Persiste: /Account/Register sigue público con el formulario (prueba [HAL-046] falla).
- **Evidencias:** `EV-IT07-IDENTIDAD-01_registro_publico.png`, `EV-IT07-IDENTIDAD-02_registro_error_415.png`, `EV-IT07-IDENTIDAD-03_registro_diagnostico.txt`
- **Prueba automática:** `modulos/publico/identidad.spec.ts:28` — Falla en IT-13. Para repetirla: `npx playwright test -g "HAL-046"` (PowerShell, en `03_TESTING\pruebas`)

### HAL-047 · El servidor de identidad no tiene encabezados de seguridad y acepta flujos antiguos

**Normal** · prioridad Media · Confirmado · módulo Seguridad · detectado en IT-07

- **Qué se observó:** dsalud-identity-prod responde sin Strict-Transport-Security, Content-Security-Policy ni X-Frame-Options, expone X-Powered-By: ASP.NET y Kestrel, usa jQuery 2.2.0 y Bootstrap 3.3.7, y anuncia los flujos implicit y password (desaconsejados). La cookie de TempData no es Secure ni HttpOnly.
- **Por qué importa:** El servidor que entrega las sesiones de todos los usuarios no tiene las protecciones básicas del navegador y mantiene flujos de login que las guías actuales desaconsejan.
- **Qué hacer:** Agregar HSTS, CSP y frame-ancestors, quitar X-Powered-By, actualizar o quitar las librerías de la plantilla y deshabilitar implicit y password si ningún cliente los necesita.
- **Última reprueba:** IT-13 (07/12/2026): Persiste: el servidor de identidad sigue sin HSTS ni CSP, con X-Powered-By e implicit y password (prueba [HAL-047] falla).
- **Evidencias:** `EV-IT07-IDENTIDAD-03_registro_diagnostico.txt`
- **Prueba automática:** `modulos/publico/identidad.spec.ts:35` — Falla en IT-13. Para repetirla: `npx playwright test -g "HAL-047"` (PowerShell, en `03_TESTING\pruebas`)


## Backend (API)

### HAL-026 · El facilitador abre por URL las secciones exclusivas del médico

**Normal** · prioridad Alta · Confirmado · módulo Configuración · detectado en IT-04 · corrigen: Frontend y Backend (API)

- **Qué se observó:** El menú de Configuración del facilitador muestra solo Información personal, Preferencias y Equipo médico, pero /ingresos, /consultation-types, /consultation-prices y /formularios/atencion se abren escribiendo la URL (con datos vacíos de la propia cuenta del facilitador). En IT-06 también abre Cuestionarios, Recetas y Exámenes predeterminados.
- **Por qué importa:** El facilitador entra a secciones exclusivas del médico escribiendo la URL. Hoy solo ve datos vacíos de su propia cuenta; si el backend tampoco valida el rol, la misma vía mostraría datos del médico.
- **Qué hacer:** Proteger las rutas por rol (guardia de rutas) y redirigir al dashboard o mostrar «sin acceso».
- **Última reprueba:** IT-13 (07/12/2026): Persiste: el facilitador sigue abriendo por URL las 7 secciones exclusivas del médico (prueba [HAL-026] falla).
- **Evidencias:** `EV-IT04-FACILITADOR-06_ingresos_por_url.png`, `EV-IT04-FACILITADOR-07_tipos_consulta_por_url.png`
- **Prueba automática:** `modulos/facilitador/facilitador.spec.ts:86` — Falla en IT-13. Para repetirla: `npx playwright test -g "HAL-026"` (PowerShell, en `03_TESTING\pruebas`)

### HAL-033 · La sesión completa (tokens y datos personales) queda en sessionStorage

**Normal** · prioridad Alta · Confirmado · módulo Seguridad · detectado en IT-05 · corrigen: Frontend y Backend (API)

- **Qué se observó:** sessionStorage.authState guarda el accessToken (JWT de 24 h), el refreshToken y datos del usuario: documento de identidad, fecha de nacimiento, género y correo. Cualquier script de la página puede leerlos y renovar la sesión fuera del navegador.
- **Por qué importa:** Cualquier script que corra en la página puede copiar el token y el refresh token y seguir usando la sesión desde otro equipo. También deja expuestos datos personales del usuario.
- **Qué hacer:** Dejar el refresh token fuera del alcance de scripts (cookie HttpOnly, Secure y SameSite emitida por el backend, o un backend-for-frontend), acortar la vida del access token y no guardar datos personales que la interfaz no necesita.
- **Última reprueba:** IT-13 (07/12/2026): Persiste: sessionStorage sigue guardando refreshToken y datos personales (CP-038 falla).
- **Evidencias:** `EV-IT05-SESION-01_estructura_authState.txt`
- **Prueba automática:** `modulos/doctor/sesion.spec.ts:14` — Falla en IT-13. Para repetirla: `npx playwright test -g "HAL-033"` (PowerShell, en `03_TESTING\pruebas`)

### HAL-042 · La API de usuarios acepta cambiar campos de auditoría (CreatedAt)

**Normal** · prioridad Alta · Confirmado · módulo Seguridad · detectado en IT-07

- **Qué se observó:** PATCH /admin/v2/api/Users/{id} acepta JSON Patch sobre cualquier ruta: un cambio que mezcla un campo permitido (IsNotificationSoundActive) y uno de auditoría (CreatedAt) respondió 200 y CreatedAt quedó en 1999-12-31. Se restauró. No se probaron roles, identificadores ni membresías, que podrían estar igual de expuestos.
- **Por qué importa:** El backend aplica cualquier cambio que el usuario envíe sobre su propio registro, incluso en campos que solo el sistema debería tocar. Si lo mismo vale para roles o membresías, un usuario podría darse permisos; eso no se probó.
- **Qué hacer:** Aplicar en el backend una lista blanca de rutas editables por el titular; rechazar completo un patch con rutas prohibidas (auditoría, identidad, roles, membresías) y probarlo con una prueba automática del equipo.
- **Última reprueba:** IT-13 (07/12/2026): Persiste: PATCH /admin/v2/api/Users/{id} sigue aceptando /CreatedAt (cambió a 1999-12-31 y se restauró). Cierre con la suite: la prueba automática nueva (proyecto escrituras) lo confirma y restaura CreatedAt.
- **Evidencias:** `EV-IT07-ESCRITURAS-01_registro.txt`, `EV-IT09-ESCRITURAS-01_registro.txt`, `EV-IT10-ESCRITURAS-01_registro.txt`, `EV-IT11-ESCRITURAS-01_registro.txt`, `EV-IT12-ESCRITURAS-01_registro.txt`, `EV-IT13-ESCRITURAS-01_registro.txt`, `EV-IT13-ESCRITURAS-02_suite.txt`
- **Prueba automática:** `modulos/escrituras/escrituras.spec.ts:172` — Falla en IT-13. Para repetirla: `npx playwright test -g "HAL-042"` (PowerShell, en `03_TESTING\pruebas`)


## Infraestructura (Azure)

### HAL-052 · La CSP nueva bloquea el servicio del Chat y los envíos a Sentry

**Menor** · prioridad Alta · Confirmado · módulo Seguridad · detectado en IT-13

- **Qué se observó:** El build index-BzsN5qPE (04/12/2026) agrega una Content-Security-Policy cuyo connect-src no incluye dos servicios que la app usa. (1) https://dsalud-comm-prod.azurewebsites.net (communicationUrl, servicio del Chat): el navegador bloquea GET /Chat/User/{id}/Windows y el Chat muestra «No se pudieron recuperar las conversaciones.»; al recorrer 16 secciones hubo 68 bloqueos porque el panel reintenta. (2) sentry.io: la CSP permite https://*.sentry.io, que no cubre el dominio sin subdominio al que apunta el dsn (https://sentry.io/api/1390103/envelope/), así que los envíos de Sentry se bloquean. Cada bloqueo deja un error en la consola en todas las pantallas.
- **Por qué importa:** Hoy el Chat ya no tenía servicio en QA (HAL-012, aceptado), pero con esta CSP el Chat no funcionará aunque el servicio exista, también en producción si se publica la misma configuración. Sentry queda sin datos y la consola se llena de errores de bloqueo, lo que tapa errores reales al depurar.
- **Qué hacer:** Agregar https://dsalud-comm-prod.azurewebsites.net (y wss:// si el Chat usa WebSocket) a connect-src, o el host de comunicaciones que corresponda a cada ambiente. Para Sentry, agregar https://sentry.io (o usar el host de ingesta o un tunnel). Revisar con la consola abierta todas las funciones, incluida la teleconsulta, antes de publicar cambios de CSP; se puede probar primero con Content-Security-Policy-Report-Only.
- **Evidencias:** `EV-IT13-SEGURIDAD-01_build_encabezados.txt`, `EV-IT13-CHAT-01_chat.png`, `EV-IT13-SUITE-02_cierre.txt`
- **Prueba automática:** `modulos/doctor/global.spec.ts:90` — Falla en IT-13. Para repetirla: `npx playwright test -g "HAL-052"` (PowerShell, en `03_TESTING\pruebas`)
- **Prueba automática:** `modulos/publico/seguridad.spec.ts:93` — Falla en IT-13. Para repetirla: `npx playwright test -g "HAL-052"` (PowerShell, en `03_TESTING\pruebas`)

### HAL-034 · La API acepta peticiones de cualquier origen (CORS *)

**Menor** · prioridad Media · Confirmado · módulo Seguridad · detectado en IT-05

- **Qué se observó:** Las respuestas y el preflight de dsaludprod.azure-api.net devuelven Access-Control-Allow-Origin: * y autorizan el encabezado authorization para un origen ajeno. Como la sesión usa tokens Bearer y no cookies, un sitio ajeno solo puede llamar a la API si obtiene el token (ver HAL-033).
- **Qué hacer:** Restringir CORS en API Management a los orígenes de la aplicación (QA y producción).
- **Última reprueba:** IT-13 (07/12/2026): Persiste: la API sigue respondiendo Access-Control-Allow-Origin: * a un origen ajeno.
- **Evidencias:** `EV-IT05-SEGURIDAD-01_encabezados_http.txt`
- **Prueba automática:** `modulos/publico/seguridad.spec.ts:51` — Falla en IT-13. Para repetirla: `npx playwright test -g "HAL-034"` (PowerShell, en `03_TESTING\pruebas`)

### HAL-035 · Respuestas de error del sitio y de la API sin nosniff ni HSTS

**Menor** · prioridad Baja · Confirmado · módulo Seguridad · detectado en IT-05

- **Qué se observó:** index.html, JS y CSS traen X-Content-Type-Options: nosniff y HSTS, pero las respuestas 404 del sitio (recurso inexistente, favicon) y las de la API no los traen. La API además expone X-Powered-By: ASP.NET y por http:// responde 404 en vez de redirigir.
- **Qué hacer:** Aplicar nosniff (y HSTS) también a las respuestas de error del sitio y en una política global de API Management; quitar X-Powered-By.
- **Última reprueba:** IT-13 (07/12/2026): Persiste: el 404 del sitio y las respuestas de la API siguen sin nosniff (prueba [HAL-035] falla).
- **Evidencias:** `EV-IT05-SEGURIDAD-01_encabezados_http.txt`
- **Prueba automática:** `modulos/publico/seguridad.spec.ts:40` — Falla en IT-13. Para repetirla: `npx playwright test -g "HAL-035"` (PowerShell, en `03_TESTING\pruebas`)


## Frontend

### HAL-011 · El frontend mezcla el backend de producción y el de prueba

**Normal** · prioridad Alta · Confirmado · módulo Global · detectado en IT-03

- **Qué se observó:** En la misma sesión, el dashboard llama a /medfull/v2/api/MedicalCares/GetAgendaForDisplay y la Agenda a /medfull-test-cus/v2/api/.../AttendToday. El token lo emite dsalud-identity-prod y el chat apunta a dsalud-comm-prod. No queda claro con qué datos trabaja el ambiente.
- **Por qué importa:** En QA, parte de la app lee y escribe en el backend de producción. Los resultados de las pruebas no muestran un solo ambiente y una acción de prueba puede tocar datos reales.
- **Qué hacer:** Definir una sola configuración de API por ambiente y documentar contra qué backend trabaja proud-river.
- **Última reprueba:** IT-13 (07/12/2026): Persiste: medfullUrl sigue apuntando a producción y el dashboard y la Agenda piden MedicalCares a /medfull/v2 (CP-027 falla).
- **Evidencias:** `EV-IT03-RED-01_backends_y_credenciales.txt`
- **Prueba automática:** `modulos/doctor/global.spec.ts:22` — Falla en IT-13. Para repetirla: `npx playwright test -g "HAL-011"` (PowerShell, en `03_TESTING\pruebas`)

### HAL-026 · El facilitador abre por URL las secciones exclusivas del médico

**Normal** · prioridad Alta · Confirmado · módulo Configuración · detectado en IT-04 · corrigen: Frontend y Backend (API)

- **Qué se observó:** El menú de Configuración del facilitador muestra solo Información personal, Preferencias y Equipo médico, pero /ingresos, /consultation-types, /consultation-prices y /formularios/atencion se abren escribiendo la URL (con datos vacíos de la propia cuenta del facilitador). En IT-06 también abre Cuestionarios, Recetas y Exámenes predeterminados.
- **Por qué importa:** El facilitador entra a secciones exclusivas del médico escribiendo la URL. Hoy solo ve datos vacíos de su propia cuenta; si el backend tampoco valida el rol, la misma vía mostraría datos del médico.
- **Qué hacer:** Proteger las rutas por rol (guardia de rutas) y redirigir al dashboard o mostrar «sin acceso».
- **Última reprueba:** IT-13 (07/12/2026): Persiste: el facilitador sigue abriendo por URL las 7 secciones exclusivas del médico (prueba [HAL-026] falla).
- **Evidencias:** `EV-IT04-FACILITADOR-06_ingresos_por_url.png`, `EV-IT04-FACILITADOR-07_tipos_consulta_por_url.png`
- **Prueba automática:** `modulos/facilitador/facilitador.spec.ts:86` — Falla en IT-13. Para repetirla: `npx playwright test -g "HAL-026"` (PowerShell, en `03_TESTING\pruebas`)

### HAL-033 · La sesión completa (tokens y datos personales) queda en sessionStorage

**Normal** · prioridad Alta · Confirmado · módulo Seguridad · detectado en IT-05 · corrigen: Frontend y Backend (API)

- **Qué se observó:** sessionStorage.authState guarda el accessToken (JWT de 24 h), el refreshToken y datos del usuario: documento de identidad, fecha de nacimiento, género y correo. Cualquier script de la página puede leerlos y renovar la sesión fuera del navegador.
- **Por qué importa:** Cualquier script que corra en la página puede copiar el token y el refresh token y seguir usando la sesión desde otro equipo. También deja expuestos datos personales del usuario.
- **Qué hacer:** Dejar el refresh token fuera del alcance de scripts (cookie HttpOnly, Secure y SameSite emitida por el backend, o un backend-for-frontend), acortar la vida del access token y no guardar datos personales que la interfaz no necesita.
- **Última reprueba:** IT-13 (07/12/2026): Persiste: sessionStorage sigue guardando refreshToken y datos personales (CP-038 falla).
- **Evidencias:** `EV-IT05-SESION-01_estructura_authState.txt`
- **Prueba automática:** `modulos/doctor/sesion.spec.ts:14` — Falla en IT-13. Para repetirla: `npx playwright test -g "HAL-033"` (PowerShell, en `03_TESTING\pruebas`)

### HAL-041 · El código público del frontend trae el identityClientSecret

**Normal** · prioridad Alta · Impacto por confirmar · módulo Seguridad · detectado en IT-07 · corrigen: Servidor de identidad y Frontend

- **Qué se observó:** La configuración del bundle index-C8kCgWpM.js incluye identityClientSecret junto a adminUrl y medfullUrl. Cualquiera que abra la página puede leer la clave del cliente WebMedicClient, y el login la envía en cada inicio y renovación de sesión. Confirmado: la clave es pública. Por confirmar: qué permite por sí sola; el servidor anuncia client_credentials en sus metadatos, pero no se verificó si este cliente lo tiene habilitado. No se copió el valor ni se probó usarlo.
- **Por qué importa:** Una app que corre en el navegador no puede guardar secretos: cualquiera que abra la página lee la clave y puede presentarse como la aplicación ante el servidor de identidad. Si ese cliente admite client_credentials, la clave daría acceso a las APIs sin usuario; eso no se ha comprobado. Severidad Normal desde IT-08 por decisión del responsable del testing (QA); el secreto es del servidor de identidad de producción, así que vuelve a Crítica si se confirma client_credentials.
- **Qué hacer:** Servidor de identidad: convertir WebMedicClient en cliente público con authorization_code + PKCE y revisar si tiene client_credentials. Frontend: cambiar el login a ese flujo y quitar el secreto de la configuración. Después, rotar el secreto.
- **Última reprueba:** IT-13 (07/12/2026): Persiste: el build nuevo sigue publicando identityClientSecret con valor (prueba [HAL-041]; valor no copiado).
- **Evidencias:** `EV-IT07-HAL-041_secreto_cliente_identidad.txt`, `EV-IT07-IDENTIDAD-03_registro_diagnostico.txt`, `EV-IT08-SEGURIDAD-01_build_encabezados_identidad.txt`
- **Prueba automática:** `modulos/publico/identidad.spec.ts:15` — Falla en IT-13. Para repetirla: `npx playwright test -g "HAL-041"` (PowerShell, en `03_TESTING\pruebas`)

### HAL-013 · La tarjeta «Disponibilidad» del dashboard cuenta horas agendadas

**Normal** · prioridad Media · Confirmado · módulo Dashboard · detectado en IT-03

- **Qué se observó:** Total y Nuevos vienen de TotalCount y NewCount de GetAgendaForDisplay, el endpoint de las horas agendadas; no reflejan los bloques de disponibilidad.
- **Qué hacer:** Alimentar la tarjeta desde Availabilities o renombrarla y explicar qué cuentan Total y Nuevos.
- **Última reprueba:** IT-13 (07/12/2026): Persiste: la tarjeta «Disponibilidad» sigue con «6 Total · 0 Nuevos» (horas agendadas, no bloques).
- **Evidencias:** `EV-IT03-DASHBOARD-01_tarjetas.png`, `EV-IT03-RED-01_backends_y_credenciales.txt`

### HAL-051 · Sentry del frontend de QA se identifica como producción y envía métricas de ejemplo

**Menor** · prioridad Media · Confirmado · módulo Seguridad · detectado en IT-12

- **Qué se observó:** El build index-nzmrJDJm (03/12/2026) inicializa Sentry (sentry.io, proyecto 1390103) con environment "production" aunque se publica en QA. Envía en cada carga tres métricas fijas de ejemplo (button_click = 1, page_load_time = 150, response_time = 200), se vio el envío a sentry.io/api/1390103/envelope. Además activa la grabación de sesiones (Replay) en el 10 % de las sesiones, la captura de la consola (log, warn y error), tracing y profiling al 10 %. Replay usa el enmascarado por defecto (textos, campos y medios tapados). No se había visto en builds anteriores (el código creció de 1,29 MB a 1,62 MB).
- **Por qué importa:** Los errores y métricas de QA quedan mezclados con los de producción en Sentry, y las métricas fijas no miden nada (ensucian paneles y alertas). La grabación de sesiones y la captura de consola envían a un tercero información de una aplicación médica: el enmascarado por defecto la reduce, pero el alcance debe ser una decisión explícita y documentada, sobre todo en la Ficha clínica.
- **Qué hacer:** Tomar environment de la configuración de cada ambiente (qa, staging, production). Quitar las métricas de ejemplo. Decidir si se necesita la grabación de sesiones en una app con datos de salud; si se mantiene, dejar explícito el enmascarado (maskAllText, maskAllInputs, blockAllMedia), excluir la Ficha clínica y documentarlo. Limitar la captura de consola a errores.
- **Última reprueba:** IT-13 (07/12/2026): Persiste: la configuración de Sentry no cambió (environment "production", Replay al 10 % y tres métricas de ejemplo; prueba [HAL-051] falla). Con la CSP nueva los envíos a sentry.io quedan bloqueados (ver HAL-052).
- **Evidencias:** `EV-IT12-SEGURIDAD-01_build_encabezados.txt`, `EV-IT13-SEGURIDAD-01_build_encabezados.txt`
- **Prueba automática:** `modulos/publico/identidad.spec.ts:49` — Falla en IT-13. Para repetirla: `npx playwright test -g "HAL-051"` (PowerShell, en `03_TESTING\pruebas`)

### HAL-014 · «Últimas Agendadas» muestra horas futuras y la imagen tapa el texto

**Menor** · prioridad Baja · Confirmado · módulo Dashboard · detectado en IT-03

- **Qué se observó:** La lista muestra las próximas horas, no las últimas. El estetoscopio de fondo queda encima de las fechas y del botón «Ver Agenda».
- **Qué hacer:** Cambiar a «Próximas horas» y llevar la imagen detrás del contenido.
- **Última reprueba:** IT-13 (07/12/2026): Persiste: sigue «Últimas Agendadas: Sin agendas próximas» con el estetoscopio encima del texto; el texto está en el código (prueba [HAL-014] falla).
- **Evidencias:** `EV-IT03-DASHBOARD-01_tarjetas.png`, `EV-IT11-DASHBOARD-02_ultimas_agendadas.png`, `EV-IT12-DASHBOARD-02_ultimas_agendadas.png`, `EV-IT13-DASHBOARD-02_ultimas_agendadas.png`
- **Prueba automática:** `modulos/doctor/dashboard.spec.ts:24` — Falla en IT-13. Para repetirla: `npx playwright test -g "HAL-014"` (PowerShell, en `03_TESTING\pruebas`)

### HAL-024 · Peticiones repetidas al abrir Disponibilidad y Agenda

**Menor** · prioridad Baja · Confirmado · módulo Disponibilidad · detectado en IT-03

- **Qué se observó:** Cada cambio de vista vuelve a pedir Services?types=1, Users/{id}/GetServices y Staffs/User/{id}?size=99999999 (Staffs, 4 veces en la sesión).
- **Qué hacer:** Guardar en caché los catálogos durante la sesión y paginar Staffs.
- **Última reprueba:** IT-13 (07/12/2026): Persiste: Equipo médico se sigue pidiendo con size=99999999 (prueba [HAL-024] falla). Cierre con la suite: la prueba [HAL-024] había pasado en falso por tiempo; ajustada, confirma que Staffs se sigue pidiendo con size=99999999.
- **Evidencias:** `EV-IT03-RED-01_backends_y_credenciales.txt`, `EV-IT13-SUITE-02_cierre.txt`
- **Prueba automática:** `modulos/doctor/global.spec.ts:69` — Falla en IT-13. Para repetirla: `npx playwright test -g "HAL-024"` (PowerShell, en `03_TESTING\pruebas`)

### HAL-022 · El panel derecho del login es un bloque azul vacío

**Trivial** · prioridad Baja · Confirmado · módulo Login · detectado en IT-03

- **Qué se observó:** La mitad derecha del login es un rectángulo azul sin imagen ni texto.
- **Qué hacer:** Agregar la imagen o el contenido previsto, o quitar el panel.
- **Última reprueba:** IT-13 (07/12/2026): Persiste: el panel derecho del login y de Recuperar contraseña sigue siendo un bloque azul vacío (evidencia de la suite).
- **Evidencias:** `EV-IT03-LOGIN-01_credenciales_precargadas.png`

### HAL-028 · Disponibilidad del facilitador pide médico «para ver sus pacientes»

**Trivial** · prioridad Baja · Confirmado · módulo Disponibilidad · detectado en IT-04

- **Qué se observó:** Antes de elegir un médico, Calendario (Disponibilidad) muestra «Selecciona un médico para ver sus pacientes», el mismo texto de la Agenda, aunque esa vista muestra disponibilidad y no pacientes.
- **Qué hacer:** Usar «Selecciona un médico para ver su disponibilidad».
- **Última reprueba:** IT-13 (07/12/2026): Persiste: sigue «Selecciona un médico para ver sus pacientes.» en Disponibilidad del facilitador (prueba [HAL-028] falla).
- **Evidencias:** `EV-IT04-FACILITADOR-05_configuracion.png`, `EV-IT10-SEGURIDAD-01_build_codigo_encabezados.txt`, `EV-IT10-FACILITADOR-05_disponibilidad_sin_medico.png`
- **Prueba automática:** `modulos/facilitador/facilitador.spec.ts:106` — Falla en IT-13. Para repetirla: `npx playwright test -g "HAL-028"` (PowerShell, en `03_TESTING\pruebas`)

### HAL-031 · El título de la pestaña de Precios consulta no coincide con su encabezado

**Trivial** · prioridad Baja · Confirmado · módulo Configuración · detectado en IT-04

- **Qué se observó:** Desde IT-10 solo queda Precios: la pestaña dice «Precios de consulta | Medfull» y el encabezado «Precios consulta». (Antes también Tipos: «Tipos de consulta configurados | Medfull» frente a «Tipos de consulta»; corregido en IT-10.)
- **Qué hacer:** Usar el mismo nombre en menú, encabezado y título.
- **Última reprueba:** IT-13 (07/12/2026): Persiste: Precios sigue con la pestaña «Precios de consulta | Medfull» y el encabezado «Precios consulta» (prueba [HAL-031] falla).
- **Evidencias:** `EV-IT10-PRECIOS_CONSULTA-01_seccion.png`
- **Prueba automática:** `modulos/doctor/configuracion.spec.ts:44` — Falla en IT-13. Para repetirla: `npx playwright test -g "HAL-031"` (PowerShell, en `03_TESTING\pruebas`)

### HAL-029 · El facilitador aparece en su propia lista de médicos

**Sin severidad** · prioridad Baja · Confirmado · módulo Agenda · detectado en IT-04

- **Qué se observó:** El panel de médicos de Agenda, Disponibilidad y Chat incluye la cuenta del propio facilitador («Facilitador Clinic») junto a los médicos que representa. Los botones de la lista no indican cuál está elegido a un lector de pantalla.
- **Qué hacer:** Confirmar si el facilitador debe aparecer; marcar el médico elegido con aria-pressed o aria-current.
- **Última reprueba:** IT-13 (07/12/2026): Persiste: la cuenta del facilitador sigue en su lista de médicos y la elección no se anuncia (prueba [HAL-029] falla).
- **Evidencias:** `EV-IT04-FACILITADOR-02_agenda_medico.png`
- **Prueba automática:** `modulos/facilitador/facilitador.spec.ts:119` — Falla en IT-13. Para repetirla: `npx playwright test -g "HAL-029"` (PowerShell, en `03_TESTING\pruebas`)
