# Hallazgos abiertos para corregir

Generado el 22/12/2026 desde `03_TESTING/datos` · última iteración **IT-19** (2026-12-22) sobre build index-f4MFZ1ug (publicado 21/12 22:16 GMT) · 12 hallazgos activos.

Un hallazgo que corrigen dos equipos aparece en los dos. Las evidencias están en `03_TESTING/evidencias/`; el detalle completo y el historial, en el panel (`index.html`, sección Hallazgos).

| Quién corrige | Hallazgos | IDs |
|---|---|---|
| Servidor de identidad | 3 | HAL-041, HAL-046, HAL-047 |
| Backend (API) | 3 | HAL-033, HAL-042, HAL-056 |
| Infraestructura (Azure) | 1 | HAL-034 |
| Frontend | 6 | HAL-033, HAL-041, HAL-013, HAL-051, HAL-014, HAL-029 |
| Backend (API Management) | 1 | HAL-057 |

## Servidor de identidad

### HAL-041 · El código público del frontend trae el identityClientSecret

**Normal** · prioridad Alta · Impacto por confirmar · módulo Seguridad · detectado en IT-07 · corrigen: Servidor de identidad y Frontend

- **Qué se observó:** La configuración del bundle index-C8kCgWpM.js incluye identityClientSecret junto a adminUrl y medfullUrl. Cualquiera que abra la página puede leer la clave del cliente WebMedicClient, y el login la envía en cada inicio y renovación de sesión. Confirmado: la clave es pública. Por confirmar: qué permite por sí sola; el servidor anuncia client_credentials en sus metadatos, pero no se verificó si este cliente lo tiene habilitado. No se copió el valor ni se probó usarlo.
- **Por qué importa:** Una app que corre en el navegador no puede guardar secretos: cualquiera que abra la página lee la clave y puede presentarse como la aplicación ante el servidor de identidad. Si ese cliente admite client_credentials, la clave daría acceso a las APIs sin usuario; eso no se ha comprobado. Severidad Normal desde IT-08 por decisión del responsable del testing (QA); el secreto es del servidor de identidad de producción, así que vuelve a Crítica si se confirma client_credentials.
- **Qué hacer:** Servidor de identidad: convertir WebMedicClient en cliente público con authorization_code + PKCE y revisar si tiene client_credentials. Frontend: cambiar el login a ese flujo y quitar el secreto de la configuración. Después, rotar el secreto.
- **Última reprueba:** IT-18 (21/12/2026): Persiste: identityClientSecret sigue en la configuración publicada (valor no copiado).
- **Evidencias recientes:** `EV-IT16-SUITE-01_resultados.txt`, `EV-IT17-SEGURIDAD-01_infraestructura_y_build.txt`, `EV-IT18-SEGURIDAD-01_build_y_endpoints.txt`
- **Prueba automática:** `modulos/publico/identidad.spec.ts:15` — Falla en IT-19. Para repetirla: `npx playwright test -g "HAL-041"` (PowerShell, en `03_TESTING\pruebas`)

### HAL-046 · El registro público del servidor de identidad está roto y abierto

**Normal** · prioridad Alta · Confirmado · módulo Seguridad · detectado en IT-07

- **Qué se observó:** https://dsalud-identity-prod.azurewebsites.net/Account/Register es una plantilla de 2018 pública. Su formulario responde 415, por lo que el registro web no funciona; detrás, el mismo endpoint acepta JSON sin sesión ni antiforgery y responde 500 «error when registering» ante datos vacíos. No se ve CAPTCHA ni límites.
- **Por qué importa:** Hay un endpoint público que crea usuarios sin CAPTCHA ni sesión. Hoy falla con error 500; si se arregla tal como está, quedaría abierto a registros automáticos.
- **Qué hacer:** Quitar la página de registro si no se usa; si el registro de pacientes debe existir, protegerlo con CAPTCHA validado en el backend, límites por correo y origen, validación con 400 y verificación de correo.
- **Última reprueba:** IT-18 (21/12/2026): Persiste: /Account/Register responde 200 y un POST vacío responde 500.
- **Evidencias recientes:** `EV-IT16-SUITE-01_resultados.txt`, `EV-IT17-SEGURIDAD-01_infraestructura_y_build.txt`, `EV-IT18-SEGURIDAD-01_build_y_endpoints.txt`
- **Prueba automática:** `modulos/publico/identidad.spec.ts:28` — Falla en IT-19. Para repetirla: `npx playwright test -g "HAL-046"` (PowerShell, en `03_TESTING\pruebas`)

### HAL-047 · El servidor de identidad no tiene encabezados de seguridad y acepta flujos antiguos

**Normal** · prioridad Media · Confirmado · módulo Seguridad · detectado en IT-07

- **Qué se observó:** dsalud-identity-prod responde sin Strict-Transport-Security, Content-Security-Policy ni X-Frame-Options, expone X-Powered-By: ASP.NET y Kestrel, usa jQuery 2.2.0 y Bootstrap 3.3.7, y anuncia los flujos implicit y password (desaconsejados). La cookie de TempData no es Secure ni HttpOnly.
- **Por qué importa:** El servidor que entrega las sesiones de todos los usuarios no tiene las protecciones básicas del navegador y mantiene flujos de login que las guías actuales desaconsejan.
- **Qué hacer:** Agregar HSTS, CSP y frame-ancestors, quitar X-Powered-By, actualizar o quitar las librerías de la plantilla y deshabilitar implicit y password si ningún cliente los necesita.
- **Última reprueba:** IT-18 (21/12/2026): Persiste: sin HSTS ni CSP en identidad; siguen los grants implicit y password.
- **Evidencias recientes:** `EV-IT16-SUITE-01_resultados.txt`, `EV-IT17-SEGURIDAD-01_infraestructura_y_build.txt`, `EV-IT18-SEGURIDAD-01_build_y_endpoints.txt`
- **Prueba automática:** `modulos/publico/identidad.spec.ts:35` — Falla en IT-19. Para repetirla: `npx playwright test -g "HAL-047"` (PowerShell, en `03_TESTING\pruebas`)


## Backend (API)

### HAL-033 · La sesión completa (tokens y datos personales) queda en sessionStorage

**Normal** · prioridad Alta · Confirmado · módulo Seguridad · detectado en IT-05 · corrigen: Frontend y Backend (API)

- **Qué se observó:** sessionStorage.authState guarda el accessToken (JWT de 24 h), el refreshToken y datos del usuario: documento de identidad, fecha de nacimiento, género y correo. Cualquier script de la página puede leerlos y renovar la sesión fuera del navegador.
- **Por qué importa:** Cualquier script que corra en la página puede copiar el token y el refresh token y seguir usando la sesión desde otro equipo. También deja expuestos datos personales del usuario.
- **Qué hacer:** Dejar el refresh token fuera del alcance de scripts (cookie HttpOnly, Secure y SameSite emitida por el backend, o un backend-for-frontend), acortar la vida del access token y no guardar datos personales que la interfaz no necesita.
- **Última reprueba:** IT-16 (16/12/2026): Persiste: sessionStorage sigue guardando el refresh token y datos personales (la prueba falla).
- **Evidencias recientes:** `EV-IT15-SEGURIDAD-02_build_y_sesion.txt`, `EV-IT16-SEGURIDAD-01_build_encabezados_y_codigo.txt`, `EV-IT16-SUITE-01_resultados.txt`
- **Prueba automática:** `modulos/doctor/sesion.spec.ts:19` — Falla en IT-19. Para repetirla: `npx playwright test -g "HAL-033"` (PowerShell, en `03_TESTING\pruebas`)

### HAL-042 · La API de usuarios (endpoint /Users/{id}) acepta cambiar campos de auditoría (CreatedAt)

**Normal** · prioridad Alta · Confirmado · módulo Seguridad · detectado en IT-07

- **Qué se observó:** PATCH /admin/v2/api/Users/{id} acepta JSON Patch sobre cualquier ruta: un cambio que mezcla un campo permitido (IsNotificationSoundActive) y uno de auditoría (CreatedAt) respondió 200 y CreatedAt quedó en 1999-12-31. Se restauró. No se probaron roles, identificadores ni membresías, que podrían estar igual de expuestos.
- **Por qué importa:** El backend aplica cualquier cambio que el usuario envíe sobre su propio registro, incluso en campos que solo el sistema debería tocar. Si lo mismo vale para roles o membresías, un usuario podría darse permisos; eso no se probó.
- **Qué hacer:** En PATCH /Users/{id}, rechazar con 400 una lista de keys protegidas: /CreatedAt, /UpdatedAt, /DeletedAt y los campos de identidad, roles y membresías. NO hace falta restringir quién edita: el servicio lo usan varios profesionales en esachs para editar pacientes, y eso se mantiene. Es un bloqueo de keys, no un control de permisos.
- **Última reprueba:** IT-19 (22/12/2026): Reabierto. El equipo decide corregirlo en vez de aceptarlo. Hecho: /Users/Update/Self (el endpoint de la app) rechaza /CreatedAt con 400. Falta: /Users/{id}, llamado directo, todavía responde 200 y cambia el dato (reprobado 17:56). Para pasar: que /Users/{id} valide los campos y responda 400 a /CreatedAt sin cambiar nada.
- **Evidencias recientes:** `EV-IT16-SEGURIDAD-01_build_encabezados_y_codigo.txt`, `EV-IT16-SUITE-01_resultados.txt`, `EV-IT18-SEGURIDAD-01_build_y_endpoints.txt`
- **Prueba automática:** `modulos/escrituras/escrituras.spec.ts:176` — Omitida en IT-19. Para repetirla: `powershell -ExecutionPolicy Bypass -File .\ejecutar_pruebas.ps1 -Escrituras -Solo "HAL-042"` (PowerShell, en `03_TESTING\pruebas`)

### HAL-056 · PATCH de perfil con una ruta inexistente responde 500 y muestra el objeto del usuario

**Menor** · prioridad Media · Confirmado · módulo Seguridad · detectado en IT-18

- **Qué se observó:** En /admin/v2/api/Users/Update/Self, un parche con una ruta que no existe (por ejemplo /CampoQueNoExiste) responde 500; el cuerpo incluye FailedOperation (la operación enviada) y AffectedObject (el registro del usuario) en vez de un 400 con un mensaje simple.
- **Por qué importa:** Un 500 con datos internos delata detalles de la implementación y mezcla un error de entrada del usuario con una falla del servidor.
- **Qué hacer:** En el backend, validar la ruta del parche en /Users/{id} y responder 400 con un mensaje corto; no devolver el objeto afectado (como ya hace /Users/Update/Self).
- **Última reprueba:** IT-19 (22/12/2026): En el build index-7Yhf3HjR, /Users/Update/Self ya responde 400 limpio (hecho). Falta /Users/{id}, que con una ruta inexistente todavía responde 500 y devuelve el objeto del usuario. El equipo decide corregirlo (no se da por aceptado). Para pasar: /Users/{id} debe responder 400 limpio, sin el objeto.
- **Evidencias recientes:** `EV-IT18-SEGURIDAD-01_build_y_endpoints.txt`, `EV-IT19-HAL056-01_patch_ruta_inexistente.txt`


## Infraestructura (Azure)

### HAL-034 · La API acepta peticiones de cualquier origen (CORS *)

**Menor** · prioridad Media · Confirmado · módulo Seguridad · detectado en IT-05

- **Qué se observó:** Las respuestas y el preflight de dsaludprod.azure-api.net devuelven Access-Control-Allow-Origin: * y autorizan el encabezado authorization para un origen ajeno. Como la sesión usa tokens Bearer y no cookies, un sitio ajeno solo puede llamar a la API si obtiene el token (ver HAL-033).
- **Qué hacer:** Restringir CORS en API Management a los orígenes de la aplicación (QA y producción).
- **Última reprueba:** IT-18 (21/12/2026): Persiste: Access-Control-Allow-Origin: * ante un origen ajeno.
- **Evidencias recientes:** `EV-IT16-SUITE-01_resultados.txt`, `EV-IT17-SEGURIDAD-01_infraestructura_y_build.txt`, `EV-IT18-SEGURIDAD-01_build_y_endpoints.txt`
- **Prueba automática:** `modulos/publico/seguridad.spec.ts:64` — Falla en IT-19. Para repetirla: `npx playwright test -g "HAL-034"` (PowerShell, en `03_TESTING\pruebas`)


## Frontend

### HAL-033 · La sesión completa (tokens y datos personales) queda en sessionStorage

**Normal** · prioridad Alta · Confirmado · módulo Seguridad · detectado en IT-05 · corrigen: Frontend y Backend (API)

- **Qué se observó:** sessionStorage.authState guarda el accessToken (JWT de 24 h), el refreshToken y datos del usuario: documento de identidad, fecha de nacimiento, género y correo. Cualquier script de la página puede leerlos y renovar la sesión fuera del navegador.
- **Por qué importa:** Cualquier script que corra en la página puede copiar el token y el refresh token y seguir usando la sesión desde otro equipo. También deja expuestos datos personales del usuario.
- **Qué hacer:** Dejar el refresh token fuera del alcance de scripts (cookie HttpOnly, Secure y SameSite emitida por el backend, o un backend-for-frontend), acortar la vida del access token y no guardar datos personales que la interfaz no necesita.
- **Última reprueba:** IT-16 (16/12/2026): Persiste: sessionStorage sigue guardando el refresh token y datos personales (la prueba falla).
- **Evidencias recientes:** `EV-IT15-SEGURIDAD-02_build_y_sesion.txt`, `EV-IT16-SEGURIDAD-01_build_encabezados_y_codigo.txt`, `EV-IT16-SUITE-01_resultados.txt`
- **Prueba automática:** `modulos/doctor/sesion.spec.ts:19` — Falla en IT-19. Para repetirla: `npx playwright test -g "HAL-033"` (PowerShell, en `03_TESTING\pruebas`)

### HAL-041 · El código público del frontend trae el identityClientSecret

**Normal** · prioridad Alta · Impacto por confirmar · módulo Seguridad · detectado en IT-07 · corrigen: Servidor de identidad y Frontend

- **Qué se observó:** La configuración del bundle index-C8kCgWpM.js incluye identityClientSecret junto a adminUrl y medfullUrl. Cualquiera que abra la página puede leer la clave del cliente WebMedicClient, y el login la envía en cada inicio y renovación de sesión. Confirmado: la clave es pública. Por confirmar: qué permite por sí sola; el servidor anuncia client_credentials en sus metadatos, pero no se verificó si este cliente lo tiene habilitado. No se copió el valor ni se probó usarlo.
- **Por qué importa:** Una app que corre en el navegador no puede guardar secretos: cualquiera que abra la página lee la clave y puede presentarse como la aplicación ante el servidor de identidad. Si ese cliente admite client_credentials, la clave daría acceso a las APIs sin usuario; eso no se ha comprobado. Severidad Normal desde IT-08 por decisión del responsable del testing (QA); el secreto es del servidor de identidad de producción, así que vuelve a Crítica si se confirma client_credentials.
- **Qué hacer:** Servidor de identidad: convertir WebMedicClient en cliente público con authorization_code + PKCE y revisar si tiene client_credentials. Frontend: cambiar el login a ese flujo y quitar el secreto de la configuración. Después, rotar el secreto.
- **Última reprueba:** IT-18 (21/12/2026): Persiste: identityClientSecret sigue en la configuración publicada (valor no copiado).
- **Evidencias recientes:** `EV-IT16-SUITE-01_resultados.txt`, `EV-IT17-SEGURIDAD-01_infraestructura_y_build.txt`, `EV-IT18-SEGURIDAD-01_build_y_endpoints.txt`
- **Prueba automática:** `modulos/publico/identidad.spec.ts:15` — Falla en IT-19. Para repetirla: `npx playwright test -g "HAL-041"` (PowerShell, en `03_TESTING\pruebas`)

### HAL-013 · La tarjeta «Disponibilidad» del dashboard cuenta horas agendadas

**Normal** · prioridad Media · Confirmado · módulo Dashboard · detectado en IT-03

- **Qué se observó:** Total y Nuevos vienen de TotalCount y NewCount de GetAgendaForDisplay, el endpoint de las horas agendadas; no reflejan los bloques de disponibilidad.
- **Qué hacer:** Alimentar la tarjeta desde Availabilities o renombrarla y explicar qué cuentan Total y Nuevos.
- **Última reprueba:** IT-16 (16/12/2026): Persiste: el dashboard sigue mostrando «6 Total» y «0 Nuevos» en la tarjeta Disponibilidad.
- **Evidencias recientes:** `EV-IT15-DASHBOARD-02_tarjetas_chat_sin_servicio.png`, `EV-IT16-SUITE-01_resultados.txt`, `EV-IT16-DASHBOARD-01_tarjetas.png`

### HAL-051 · Sentry del frontend de QA se identifica como producción y envía métricas de ejemplo

**Menor** · prioridad Media · Confirmado · módulo Seguridad · detectado en IT-12

- **Qué se observó:** El build index-nzmrJDJm (03/12/2026) inicializa Sentry (sentry.io, proyecto 1390103) con environment "production" aunque se publica en QA. Envía en cada carga tres métricas fijas de ejemplo (button_click = 1, page_load_time = 150, response_time = 200), se vio el envío a sentry.io/api/1390103/envelope. Además activa la grabación de sesiones (Replay) en el 10 % de las sesiones, la captura de la consola (log, warn y error), tracing y profiling al 10 %. Replay usa el enmascarado por defecto (textos, campos y medios tapados). No se había visto en builds anteriores (el código creció de 1,29 MB a 1,62 MB).
- **Por qué importa:** Los errores y métricas de QA quedan mezclados con los de producción en Sentry, y las métricas fijas no miden nada (ensucian paneles y alertas). La grabación de sesiones y la captura de consola envían a un tercero información de una aplicación médica: el enmascarado por defecto la reduce, pero el alcance debe ser una decisión explícita y documentada, sobre todo en la Ficha clínica.
- **Qué hacer:** Tomar environment de la configuración de cada ambiente (qa, staging, production). Quitar las métricas de ejemplo. Decidir si se necesita la grabación de sesiones en una app con datos de salud; si se mantiene, dejar explícito el enmascarado (maskAllText, maskAllInputs, blockAllMedia), excluir la Ficha clínica y documentarlo. Limitar la captura de consola a errores.
- **Última reprueba:** IT-18 (21/12/2026): Persiste: Sentry sigue con environment «production» y métricas de ejemplo en el build nuevo.
- **Evidencias recientes:** `EV-IT16-SEGURIDAD-01_build_encabezados_y_codigo.txt`, `EV-IT16-SUITE-01_resultados.txt`, `EV-IT18-SEGURIDAD-01_build_y_endpoints.txt`
- **Prueba automática:** `modulos/publico/identidad.spec.ts:49` — Falla en IT-19. Para repetirla: `npx playwright test -g "HAL-051"` (PowerShell, en `03_TESTING\pruebas`)

### HAL-014 · «Últimas Agendadas» muestra horas futuras y la imagen tapa el texto

**Menor** · prioridad Baja · Confirmado · módulo Dashboard · detectado en IT-03

- **Qué se observó:** La lista muestra las próximas horas, no las últimas. El estetoscopio de fondo queda encima de las fechas y del botón «Ver Agenda».
- **Qué hacer:** Cambiar a «Próximas horas» y llevar la imagen detrás del contenido.
- **Última reprueba:** IT-16 (16/12/2026): Persiste: la tarjeta Agenda sigue diciendo «Últimas Agendadas:» junto a «Sin agendas próximas» (la prueba falla).
- **Evidencias recientes:** `EV-IT15-DASHBOARD-02_tarjetas_chat_sin_servicio.png`, `EV-IT16-SUITE-01_resultados.txt`, `EV-IT16-DASHBOARD-01_tarjetas.png`
- **Prueba automática:** `modulos/doctor/dashboard.spec.ts:24` — Falla en IT-19. Para repetirla: `npx playwright test -g "HAL-014"` (PowerShell, en `03_TESTING\pruebas`)

### HAL-029 · El facilitador aparece en su propia lista de médicos

**Menor** · prioridad Baja · Confirmado · módulo Agenda · detectado en IT-04

- **Qué se observó:** El panel de médicos de Agenda, Disponibilidad y Chat incluye la cuenta del propio facilitador («Facilitador Clinic») junto a los médicos que representa. Los botones de la lista no indican cuál está elegido a un lector de pantalla.
- **Qué hacer:** En el front, quitar la cuenta propia de doctorOptions o no elegirla por defecto (selectDefaultDoctor).
- **Última reprueba:** IT-19 (22/12/2026): Persiste en el build nuevo index-f4MFZ1ug. Con sesión de facilitador: la lista de Agenda muestra la cuenta del propio facilitador y queda elegida por defecto (0 botones marcados para lector de pantalla). El backend entrega 2 médicos, sin el facilitador; el código del front (doctorOptions/selectDefaultDoctor) sigue igual. Jordhan reporta corregido, pero el arreglo no está en lo publicado.
- **Evidencias recientes:** `EV-IT18-SEGURIDAD-01_build_y_endpoints.txt`, `EV-IT19-HAL029-01_facilitador_en_lista_f4MFZ1ug.png`, `EV-IT19-HAL029-02_facilitador_fuera_de_lista_7Yhf3HjR.png`
- **Prueba automática:** `modulos/facilitador/facilitador.spec.ts:119` — Falla en IT-19. Para repetirla: `npx playwright test -g "HAL-029"` (PowerShell, en `03_TESTING\pruebas`)


## Backend (API Management)

### HAL-057 · Las respuestas de las APIs no traen nosniff ni HSTS y exponen X-Powered-By

**Menor** · prioridad Baja · Confirmado · módulo Seguridad · detectado en IT-05

- **Qué se observó:** Las dos APIs (admin y medfull) no traen X-Content-Type-Options: nosniff ni Strict-Transport-Security en ninguna respuesta (200, 401 ni 404) y exponen X-Powered-By: ASP.NET. Por http:// la API responde 404 en vez de redirigir. Impacto bajo: son respuestas JSON.
- **Por qué importa:** Es la parte de backend que HAL-035 dejó pendiente desde IT-05; se separó para cerrar la del sitio.
- **Qué hacer:** Política global en API Management (set-header en la salida) con nosniff y HSTS, y quitar X-Powered-By. Cierre: la prueba [HAL-057] pasa.
- **Última reprueba:** IT-18 (21/12/2026): Persiste: sin nosniff ni HSTS en respuestas 200, 401 y 404 de admin y medfull, y con X-Powered-By (comprobado con sesión del médico).
- **Evidencias recientes:** `EV-IT18-SEGURIDAD-01_build_y_endpoints.txt`, `EV-IT05-SEGURIDAD-01_encabezados_http.txt`
- **Prueba automática:** `modulos/publico/seguridad.spec.ts:52` — Falla en IT-19. Para repetirla: `npx playwright test -g "HAL-057"` (PowerShell, en `03_TESTING\pruebas`)
