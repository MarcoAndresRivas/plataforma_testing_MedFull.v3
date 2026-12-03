# Hallazgos abiertos para corregir

Generado el 03/12/2026 desde `03_TESTING/datos` · última iteración **IT-12** (2026-12-03) sobre build index-nzmrJDJm · 22 hallazgos activos.

Un hallazgo que corrigen dos equipos aparece en los dos. Las evidencias están en `03_TESTING/evidencias/`; el detalle completo y el historial, en el panel (`index.html`, sección Hallazgos).

| Quién corrige | Hallazgos | IDs |
|---|---|---|
| Servidor de identidad | 3 | HAL-041, HAL-046, HAL-047 |
| Backend (API) | 4 | HAL-026, HAL-033, HAL-042, HAL-045 |
| Infraestructura (Azure) | 3 | HAL-032, HAL-034, HAL-035 |
| Frontend | 16 | HAL-011, HAL-026, HAL-033, HAL-041, HAL-013, HAL-045, HAL-050, HAL-051, HAL-014, HAL-020, HAL-024, HAL-022, HAL-028, HAL-031, HAL-049, HAL-029 |

## Servidor de identidad

### HAL-041 · El código público del frontend trae el identityClientSecret

**Normal** · prioridad Alta · Impacto por confirmar · módulo Seguridad · detectado en IT-07 · corrigen: Servidor de identidad y Frontend

- **Qué se observó:** La configuración del bundle index-C8kCgWpM.js incluye identityClientSecret junto a adminUrl y medfullUrl. Cualquiera que abra la página puede leer la clave del cliente WebMedicClient, y el login la envía en cada inicio y renovación de sesión. Confirmado: la clave es pública. Por confirmar: qué permite por sí sola; el servidor anuncia client_credentials en sus metadatos, pero no se verificó si este cliente lo tiene habilitado. No se copió el valor ni se probó usarlo.
- **Por qué importa:** Una app que corre en el navegador no puede guardar secretos: cualquiera que abra la página lee la clave y puede presentarse como la aplicación ante el servidor de identidad. Si ese cliente admite client_credentials, la clave daría acceso a las APIs sin usuario; eso no se ha comprobado. Severidad Normal desde IT-08 por decisión del responsable del testing (QA); el secreto es del servidor de identidad de producción, así que vuelve a Crítica si se confirma client_credentials.
- **Qué hacer:** Servidor de identidad: convertir WebMedicClient en cliente público con authorization_code + PKCE y revisar si tiene client_credentials. Frontend: cambiar el login a ese flujo y quitar el secreto de la configuración. Después, rotar el secreto.
- **Última reprueba:** IT-12 (03/12/2026): Persiste: el build nuevo sigue trayendo identityClientSecret con valor (prueba [HAL-041]; valor no leído).
- **Evidencias:** `EV-IT07-HAL-041_secreto_cliente_identidad.txt`, `EV-IT07-IDENTIDAD-03_registro_diagnostico.txt`, `EV-IT08-SEGURIDAD-01_build_encabezados_identidad.txt`
- **Prueba automática:** `modulos/publico/identidad.spec.ts:15` — Falla en IT-12. Para repetirla: `npx playwright test -g "HAL-041"` (PowerShell, en `03_TESTING\pruebas`)

### HAL-046 · El registro público del servidor de identidad está roto y abierto

**Normal** · prioridad Alta · Confirmado · módulo Seguridad · detectado en IT-07

- **Qué se observó:** https://dsalud-identity-prod.azurewebsites.net/Account/Register es una plantilla de 2018 pública. Su formulario responde 415, por lo que el registro web no funciona; detrás, el mismo endpoint acepta JSON sin sesión ni antiforgery y responde 500 «error when registering» ante datos vacíos. No se ve CAPTCHA ni límites.
- **Por qué importa:** Hay un endpoint público que crea usuarios sin CAPTCHA ni sesión. Hoy falla con error 500; si se arregla tal como está, quedaría abierto a registros automáticos.
- **Qué hacer:** Quitar la página de registro si no se usa; si el registro de pacientes debe existir, protegerlo con CAPTCHA validado en el backend, límites por correo y origen, validación con 400 y verificación de correo.
- **Última reprueba:** IT-12 (03/12/2026): Persiste: /Account/Register sigue público con el formulario de registro (prueba [HAL-046] falla).
- **Evidencias:** `EV-IT07-IDENTIDAD-01_registro_publico.png`, `EV-IT07-IDENTIDAD-02_registro_error_415.png`, `EV-IT07-IDENTIDAD-03_registro_diagnostico.txt`
- **Prueba automática:** `modulos/publico/identidad.spec.ts:28` — Falla en IT-12. Para repetirla: `npx playwright test -g "HAL-046"` (PowerShell, en `03_TESTING\pruebas`)

### HAL-047 · El servidor de identidad no tiene encabezados de seguridad y acepta flujos antiguos

**Normal** · prioridad Media · Confirmado · módulo Seguridad · detectado en IT-07

- **Qué se observó:** dsalud-identity-prod responde sin Strict-Transport-Security, Content-Security-Policy ni X-Frame-Options, expone X-Powered-By: ASP.NET y Kestrel, usa jQuery 2.2.0 y Bootstrap 3.3.7, y anuncia los flujos implicit y password (desaconsejados). La cookie de TempData no es Secure ni HttpOnly.
- **Por qué importa:** El servidor que entrega las sesiones de todos los usuarios no tiene las protecciones básicas del navegador y mantiene flujos de login que las guías actuales desaconsejan.
- **Qué hacer:** Agregar HSTS, CSP y frame-ancestors, quitar X-Powered-By, actualizar o quitar las librerías de la plantilla y deshabilitar implicit y password si ningún cliente los necesita.
- **Última reprueba:** IT-12 (03/12/2026): Persiste: el servidor de identidad sigue sin HSTS ni CSP, con X-Powered-By y anunciando implicit y password (prueba [HAL-047] falla).
- **Evidencias:** `EV-IT07-IDENTIDAD-03_registro_diagnostico.txt`
- **Prueba automática:** `modulos/publico/identidad.spec.ts:35` — Falla en IT-12. Para repetirla: `npx playwright test -g "HAL-047"` (PowerShell, en `03_TESTING\pruebas`)


## Backend (API)

### HAL-026 · El facilitador abre por URL las secciones exclusivas del médico

**Normal** · prioridad Alta · Confirmado · módulo Configuración · detectado en IT-04 · corrigen: Frontend y Backend (API)

- **Qué se observó:** El menú de Configuración del facilitador muestra solo Información personal, Preferencias y Equipo médico, pero /ingresos, /consultation-types, /consultation-prices y /formularios/atencion se abren escribiendo la URL (con datos vacíos de la propia cuenta del facilitador). En IT-06 también abre Cuestionarios, Recetas y Exámenes predeterminados.
- **Por qué importa:** El facilitador entra a secciones exclusivas del médico escribiendo la URL. Hoy solo ve datos vacíos de su propia cuenta; si el backend tampoco valida el rol, la misma vía mostraría datos del médico.
- **Qué hacer:** Proteger las rutas por rol (guardia de rutas) y redirigir al dashboard o mostrar «sin acceso».
- **Última reprueba:** IT-12 (03/12/2026): Persiste: el facilitador sigue abriendo por URL las 7 secciones exclusivas del médico (prueba [HAL-026] falla).
- **Evidencias:** `EV-IT04-FACILITADOR-06_ingresos_por_url.png`, `EV-IT04-FACILITADOR-07_tipos_consulta_por_url.png`
- **Prueba automática:** `modulos/facilitador/facilitador.spec.ts:86` — Falla en IT-12. Para repetirla: `npx playwright test -g "HAL-026"` (PowerShell, en `03_TESTING\pruebas`)

### HAL-033 · La sesión completa (tokens y datos personales) queda en sessionStorage

**Normal** · prioridad Alta · Confirmado · módulo Seguridad · detectado en IT-05 · corrigen: Frontend y Backend (API)

- **Qué se observó:** sessionStorage.authState guarda el accessToken (JWT de 24 h), el refreshToken y datos del usuario: documento de identidad, fecha de nacimiento, género y correo. Cualquier script de la página puede leerlos y renovar la sesión fuera del navegador.
- **Por qué importa:** Cualquier script que corra en la página puede copiar el token y el refresh token y seguir usando la sesión desde otro equipo. También deja expuestos datos personales del usuario.
- **Qué hacer:** Dejar el refresh token fuera del alcance de scripts (cookie HttpOnly, Secure y SameSite emitida por el backend, o un backend-for-frontend), acortar la vida del access token y no guardar datos personales que la interfaz no necesita.
- **Última reprueba:** IT-12 (03/12/2026): Persiste: sessionStorage sigue guardando refreshToken y datos personales (prueba CP-038 falla).
- **Evidencias:** `EV-IT05-SESION-01_estructura_authState.txt`
- **Prueba automática:** `modulos/doctor/sesion.spec.ts:14` — Falla en IT-12. Para repetirla: `npx playwright test -g "HAL-033"` (PowerShell, en `03_TESTING\pruebas`)

### HAL-042 · La API de usuarios acepta cambiar campos de auditoría (CreatedAt)

**Normal** · prioridad Alta · Confirmado · módulo Seguridad · detectado en IT-07

- **Qué se observó:** PATCH /admin/v2/api/Users/{id} acepta JSON Patch sobre cualquier ruta: un cambio que mezcla un campo permitido (IsNotificationSoundActive) y uno de auditoría (CreatedAt) respondió 200 y CreatedAt quedó en 1999-12-31. Se restauró. No se probaron roles, identificadores ni membresías, que podrían estar igual de expuestos.
- **Por qué importa:** El backend aplica cualquier cambio que el usuario envíe sobre su propio registro, incluso en campos que solo el sistema debería tocar. Si lo mismo vale para roles o membresías, un usuario podría darse permisos; eso no se probó.
- **Qué hacer:** Aplicar en el backend una lista blanca de rutas editables por el titular; rechazar completo un patch con rutas prohibidas (auditoría, identidad, roles, membresías) y probarlo con una prueba automática del equipo.
- **Última reprueba:** IT-12 (03/12/2026): Persiste: PATCH /admin/v2/api/Users/{id} sigue aceptando /CreatedAt (cambió a 1999-12-31 y se restauró el valor original).
- **Evidencias:** `EV-IT07-ESCRITURAS-01_registro.txt`, `EV-IT09-ESCRITURAS-01_registro.txt`, `EV-IT10-ESCRITURAS-01_registro.txt`, `EV-IT11-ESCRITURAS-01_registro.txt`, `EV-IT12-ESCRITURAS-01_registro.txt`

### HAL-045 · Editar disponibilidad con término anterior al inicio informa éxito sin guardar

**Menor** · prioridad Media · Confirmado · módulo Disponibilidad · detectado en IT-07 · corrigen: Frontend y Backend (API)

- **Qué se observó:** El selector Hora término ofrece todas las horas. Con término 21:00 e inicio 22:00 se envía el PATCH, el backend responde 204 sin cambiar el bloque y la interfaz dice «Disponibilidad se actualizó correctamente.». Desde IT-10 la validación existe al agregar, pero no al editar.
- **Qué hacer:** Filtrar las horas de término posteriores al inicio y tratar el 204 sin cambios como error con su mensaje.
- **Última reprueba:** IT-12 (03/12/2026): Persiste: al editar, término 21:00 con inicio 22:00 da PATCH 204 y «Disponibilidad se actualizó correctamente.»; al recargar el bloque sigue 22:00 - 22:30.
- **Evidencias:** `EV-IT07-DISPONIBILIDAD-08_termino_antes_de_inicio.png`, `EV-IT07-ESCRITURAS-01_registro.txt`, `EV-IT09-DISPONIBILIDAD-04_termino_antes_de_inicio.png`, `EV-IT10-DISPONIBILIDAD-03_termino_antes_de_inicio.png`, `EV-IT10-DISPONIBILIDAD-04_agregar_termino_antes_de_inicio.png`, `EV-IT11-DISPONIBILIDAD-07_editar_termino_antes_de_inicio.png`, `EV-IT12-DISPONIBILIDAD-07_editar_termino_antes_de_inicio.png`


## Infraestructura (Azure)

### HAL-032 · Sin Content-Security-Policy ni protección contra framing

**Normal** · prioridad Alta · Confirmado · módulo Seguridad · detectado en IT-05

- **Qué se observó:** El documento HTML no entrega Content-Security-Policy (ni en encabezados ni en <meta>), ni X-Frame-Options o frame-ancestors. Cualquier script inyectado se ejecuta sin restricción y la app se puede incrustar en otro sitio. Con la sesión en sessionStorage (HAL-033), una inyección de script permite robar la sesión.
- **Por qué importa:** Sin Content-Security-Policy, un script inyectado corre sin restricciones y puede leer la sesión guardada (HAL-033). Sin protección de framing, la app se puede incrustar en otro sitio para engañar al usuario.
- **Qué hacer:** Definir la CSP en staticwebapp.config.json (globalHeaders): inventariar orígenes (dsaludprod.azure-api.net, emisor de identidad, reCAPTCHA de Google, fuentes), restringir script-src y agregar frame-ancestors 'none'. Probar login, reCAPTCHA y adjuntos. Una política solo Report-Only queda pendiente de aplicación.
- **Última reprueba:** IT-12 (03/12/2026): Persiste: el build nuevo agrega Referrer-Policy: same-origin, pero sigue sin Content-Security-Policy (ni en encabezados ni en el HTML) y sin X-Frame-Options ni frame-ancestors (prueba [HAL-032] falla). El desarrollador lo informó como corregido.
- **Evidencias:** `EV-IT05-SEGURIDAD-01_encabezados_http.txt`, `EV-IT11-SEGURIDAD-01_build_encabezados.txt`, `EV-IT12-SEGURIDAD-01_build_encabezados.txt`
- **Prueba automática:** `modulos/publico/seguridad.spec.ts:31` — Falla en IT-12. Para repetirla: `npx playwright test -g "HAL-032"` (PowerShell, en `03_TESTING\pruebas`)

### HAL-034 · La API acepta peticiones de cualquier origen (CORS *)

**Menor** · prioridad Media · Confirmado · módulo Seguridad · detectado en IT-05

- **Qué se observó:** Las respuestas y el preflight de dsaludprod.azure-api.net devuelven Access-Control-Allow-Origin: * y autorizan el encabezado authorization para un origen ajeno. Como la sesión usa tokens Bearer y no cookies, un sitio ajeno solo puede llamar a la API si obtiene el token (ver HAL-033).
- **Qué hacer:** Restringir CORS en API Management a los orígenes de la aplicación (QA y producción).
- **Última reprueba:** IT-12 (03/12/2026): Persiste: la API sigue respondiendo Access-Control-Allow-Origin: * a un origen ajeno (prueba [HAL-034] y revisión HTTP).
- **Evidencias:** `EV-IT05-SEGURIDAD-01_encabezados_http.txt`
- **Prueba automática:** `modulos/publico/seguridad.spec.ts:51` — Falla en IT-12. Para repetirla: `npx playwright test -g "HAL-034"` (PowerShell, en `03_TESTING\pruebas`)

### HAL-035 · Respuestas de error del sitio y de la API sin nosniff ni HSTS

**Menor** · prioridad Baja · Confirmado · módulo Seguridad · detectado en IT-05

- **Qué se observó:** index.html, JS y CSS traen X-Content-Type-Options: nosniff y HSTS, pero las respuestas 404 del sitio (recurso inexistente, favicon) y las de la API no los traen. La API además expone X-Powered-By: ASP.NET y por http:// responde 404 en vez de redirigir.
- **Qué hacer:** Aplicar nosniff (y HSTS) también a las respuestas de error del sitio y en una política global de API Management; quitar X-Powered-By.
- **Última reprueba:** IT-12 (03/12/2026): Persiste: el 404 del sitio y las respuestas de la API siguen sin nosniff (prueba [HAL-035] falla).
- **Evidencias:** `EV-IT05-SEGURIDAD-01_encabezados_http.txt`
- **Prueba automática:** `modulos/publico/seguridad.spec.ts:40` — Falla en IT-12. Para repetirla: `npx playwright test -g "HAL-035"` (PowerShell, en `03_TESTING\pruebas`)


## Frontend

### HAL-011 · El frontend mezcla el backend de producción y el de prueba

**Normal** · prioridad Alta · Confirmado · módulo Global · detectado en IT-03

- **Qué se observó:** En la misma sesión, el dashboard llama a /medfull/v2/api/MedicalCares/GetAgendaForDisplay y la Agenda a /medfull-test-cus/v2/api/.../AttendToday. El token lo emite dsalud-identity-prod y el chat apunta a dsalud-comm-prod. No queda claro con qué datos trabaja el ambiente.
- **Por qué importa:** En QA, parte de la app lee y escribe en el backend de producción. Los resultados de las pruebas no muestran un solo ambiente y una acción de prueba puede tocar datos reales.
- **Qué hacer:** Definir una sola configuración de API por ambiente y documentar contra qué backend trabaja proud-river.
- **Última reprueba:** IT-12 (03/12/2026): Persiste: el build nuevo sigue con medfullUrl de producción y el dashboard y la Agenda piden MedicalCares/GetAgendaForDisplay a /medfull/v2 (prueba CP-027 falla).
- **Evidencias:** `EV-IT03-RED-01_backends_y_credenciales.txt`
- **Prueba automática:** `modulos/doctor/global.spec.ts:22` — Falla en IT-12. Para repetirla: `npx playwright test -g "HAL-011"` (PowerShell, en `03_TESTING\pruebas`)

### HAL-026 · El facilitador abre por URL las secciones exclusivas del médico

**Normal** · prioridad Alta · Confirmado · módulo Configuración · detectado en IT-04 · corrigen: Frontend y Backend (API)

- **Qué se observó:** El menú de Configuración del facilitador muestra solo Información personal, Preferencias y Equipo médico, pero /ingresos, /consultation-types, /consultation-prices y /formularios/atencion se abren escribiendo la URL (con datos vacíos de la propia cuenta del facilitador). En IT-06 también abre Cuestionarios, Recetas y Exámenes predeterminados.
- **Por qué importa:** El facilitador entra a secciones exclusivas del médico escribiendo la URL. Hoy solo ve datos vacíos de su propia cuenta; si el backend tampoco valida el rol, la misma vía mostraría datos del médico.
- **Qué hacer:** Proteger las rutas por rol (guardia de rutas) y redirigir al dashboard o mostrar «sin acceso».
- **Última reprueba:** IT-12 (03/12/2026): Persiste: el facilitador sigue abriendo por URL las 7 secciones exclusivas del médico (prueba [HAL-026] falla).
- **Evidencias:** `EV-IT04-FACILITADOR-06_ingresos_por_url.png`, `EV-IT04-FACILITADOR-07_tipos_consulta_por_url.png`
- **Prueba automática:** `modulos/facilitador/facilitador.spec.ts:86` — Falla en IT-12. Para repetirla: `npx playwright test -g "HAL-026"` (PowerShell, en `03_TESTING\pruebas`)

### HAL-033 · La sesión completa (tokens y datos personales) queda en sessionStorage

**Normal** · prioridad Alta · Confirmado · módulo Seguridad · detectado en IT-05 · corrigen: Frontend y Backend (API)

- **Qué se observó:** sessionStorage.authState guarda el accessToken (JWT de 24 h), el refreshToken y datos del usuario: documento de identidad, fecha de nacimiento, género y correo. Cualquier script de la página puede leerlos y renovar la sesión fuera del navegador.
- **Por qué importa:** Cualquier script que corra en la página puede copiar el token y el refresh token y seguir usando la sesión desde otro equipo. También deja expuestos datos personales del usuario.
- **Qué hacer:** Dejar el refresh token fuera del alcance de scripts (cookie HttpOnly, Secure y SameSite emitida por el backend, o un backend-for-frontend), acortar la vida del access token y no guardar datos personales que la interfaz no necesita.
- **Última reprueba:** IT-12 (03/12/2026): Persiste: sessionStorage sigue guardando refreshToken y datos personales (prueba CP-038 falla).
- **Evidencias:** `EV-IT05-SESION-01_estructura_authState.txt`
- **Prueba automática:** `modulos/doctor/sesion.spec.ts:14` — Falla en IT-12. Para repetirla: `npx playwright test -g "HAL-033"` (PowerShell, en `03_TESTING\pruebas`)

### HAL-041 · El código público del frontend trae el identityClientSecret

**Normal** · prioridad Alta · Impacto por confirmar · módulo Seguridad · detectado en IT-07 · corrigen: Servidor de identidad y Frontend

- **Qué se observó:** La configuración del bundle index-C8kCgWpM.js incluye identityClientSecret junto a adminUrl y medfullUrl. Cualquiera que abra la página puede leer la clave del cliente WebMedicClient, y el login la envía en cada inicio y renovación de sesión. Confirmado: la clave es pública. Por confirmar: qué permite por sí sola; el servidor anuncia client_credentials en sus metadatos, pero no se verificó si este cliente lo tiene habilitado. No se copió el valor ni se probó usarlo.
- **Por qué importa:** Una app que corre en el navegador no puede guardar secretos: cualquiera que abra la página lee la clave y puede presentarse como la aplicación ante el servidor de identidad. Si ese cliente admite client_credentials, la clave daría acceso a las APIs sin usuario; eso no se ha comprobado. Severidad Normal desde IT-08 por decisión del responsable del testing (QA); el secreto es del servidor de identidad de producción, así que vuelve a Crítica si se confirma client_credentials.
- **Qué hacer:** Servidor de identidad: convertir WebMedicClient en cliente público con authorization_code + PKCE y revisar si tiene client_credentials. Frontend: cambiar el login a ese flujo y quitar el secreto de la configuración. Después, rotar el secreto.
- **Última reprueba:** IT-12 (03/12/2026): Persiste: el build nuevo sigue trayendo identityClientSecret con valor (prueba [HAL-041]; valor no leído).
- **Evidencias:** `EV-IT07-HAL-041_secreto_cliente_identidad.txt`, `EV-IT07-IDENTIDAD-03_registro_diagnostico.txt`, `EV-IT08-SEGURIDAD-01_build_encabezados_identidad.txt`
- **Prueba automática:** `modulos/publico/identidad.spec.ts:15` — Falla en IT-12. Para repetirla: `npx playwright test -g "HAL-041"` (PowerShell, en `03_TESTING\pruebas`)

### HAL-013 · La tarjeta «Disponibilidad» del dashboard cuenta horas agendadas

**Normal** · prioridad Media · Confirmado · módulo Dashboard · detectado en IT-03

- **Qué se observó:** Total y Nuevos vienen de TotalCount y NewCount de GetAgendaForDisplay, el endpoint de las horas agendadas; no reflejan los bloques de disponibilidad.
- **Qué hacer:** Alimentar la tarjeta desde Availabilities o renombrarla y explicar qué cuentan Total y Nuevos.
- **Última reprueba:** IT-12 (03/12/2026): Persiste: la tarjeta «Disponibilidad» sigue mostrando «6 Total · 0 Nuevos», que son horas agendadas y no bloques de disponibilidad.
- **Evidencias:** `EV-IT03-DASHBOARD-01_tarjetas.png`, `EV-IT03-RED-01_backends_y_credenciales.txt`

### HAL-045 · Editar disponibilidad con término anterior al inicio informa éxito sin guardar

**Menor** · prioridad Media · Confirmado · módulo Disponibilidad · detectado en IT-07 · corrigen: Frontend y Backend (API)

- **Qué se observó:** El selector Hora término ofrece todas las horas. Con término 21:00 e inicio 22:00 se envía el PATCH, el backend responde 204 sin cambiar el bloque y la interfaz dice «Disponibilidad se actualizó correctamente.». Desde IT-10 la validación existe al agregar, pero no al editar.
- **Qué hacer:** Filtrar las horas de término posteriores al inicio y tratar el 204 sin cambios como error con su mensaje.
- **Última reprueba:** IT-12 (03/12/2026): Persiste: al editar, término 21:00 con inicio 22:00 da PATCH 204 y «Disponibilidad se actualizó correctamente.»; al recargar el bloque sigue 22:00 - 22:30.
- **Evidencias:** `EV-IT07-DISPONIBILIDAD-08_termino_antes_de_inicio.png`, `EV-IT07-ESCRITURAS-01_registro.txt`, `EV-IT09-DISPONIBILIDAD-04_termino_antes_de_inicio.png`, `EV-IT10-DISPONIBILIDAD-03_termino_antes_de_inicio.png`, `EV-IT10-DISPONIBILIDAD-04_agregar_termino_antes_de_inicio.png`, `EV-IT11-DISPONIBILIDAD-07_editar_termino_antes_de_inicio.png`, `EV-IT12-DISPONIBILIDAD-07_editar_termino_antes_de_inicio.png`

### HAL-050 · El título de la pestaña de la Ficha clínica muestra el nombre del paciente

**Menor** · prioridad Media · Confirmado · módulo Ficha clínica · detectado en IT-10

- **Qué se observó:** Al entrar a la ficha desde la Agenda («Ver datos del paciente» → «Ver ficha clínica»), el título de la pestaña pasa a ser «<nombre completo del paciente> - Ficha clínica | Medfull». Abriendo la dirección directamente queda «Ficha clínica | Medfull». Apareció con el build index-CWtV5LlP (01/12/2026); en IT-06 el título era solo «Ficha clínica | Medfull».
- **Por qué importa:** El título de la pestaña queda en el historial del navegador, en la lista de pestañas y en lo que se comparte al presentar pantalla: el nombre del paciente sale de la ficha y queda asociado a «Ficha clínica». Además rompe el formato «<Sección> | Medfull» del resto de la app.
- **Qué hacer:** Dejar el título como «Ficha clínica | Medfull» (igual que el resto de las secciones) y mostrar el nombre del paciente solo dentro de la página.
- **Última reprueba:** IT-12 (03/12/2026): Persiste: entrando a la ficha con el enlace de la Agenda, el título de la pestaña sigue trayendo el nombre del paciente; el código nuevo mantiene ese título (prueba [HAL-050] falla; título no registrado).
- **Evidencias:** `EV-IT10-FICHA-02_titulo_con_paciente.txt`
- **Prueba automática:** `modulos/doctor/ficha_clinica.spec.ts:77` — Falla en IT-12. Para repetirla: `npx playwright test -g "HAL-050"` (PowerShell, en `03_TESTING\pruebas`)

### HAL-051 · Sentry del frontend de QA se identifica como producción y envía métricas de ejemplo

**Menor** · prioridad Media · Confirmado · módulo Seguridad · detectado en IT-12

- **Qué se observó:** El build index-nzmrJDJm (03/12/2026) inicializa Sentry (sentry.io, proyecto 1390103) con environment "production" aunque se publica en QA. Envía en cada carga tres métricas fijas de ejemplo (button_click = 1, page_load_time = 150, response_time = 200), se vio el envío a sentry.io/api/1390103/envelope. Además activa la grabación de sesiones (Replay) en el 10 % de las sesiones, la captura de la consola (log, warn y error), tracing y profiling al 10 %. Replay usa el enmascarado por defecto (textos, campos y medios tapados). No se había visto en builds anteriores (el código creció de 1,29 MB a 1,62 MB).
- **Por qué importa:** Los errores y métricas de QA quedan mezclados con los de producción en Sentry, y las métricas fijas no miden nada (ensucian paneles y alertas). La grabación de sesiones y la captura de consola envían a un tercero información de una aplicación médica: el enmascarado por defecto la reduce, pero el alcance debe ser una decisión explícita y documentada, sobre todo en la Ficha clínica.
- **Qué hacer:** Tomar environment de la configuración de cada ambiente (qa, staging, production). Quitar las métricas de ejemplo. Decidir si se necesita la grabación de sesiones en una app con datos de salud; si se mantiene, dejar explícito el enmascarado (maskAllText, maskAllInputs, blockAllMedia), excluir la Ficha clínica y documentarlo. Limitar la captura de consola a errores.
- **Evidencias:** `EV-IT12-SEGURIDAD-01_build_encabezados.txt`

### HAL-014 · «Últimas Agendadas» muestra horas futuras y la imagen tapa el texto

**Menor** · prioridad Baja · Confirmado · módulo Dashboard · detectado en IT-03

- **Qué se observó:** La lista muestra las próximas horas, no las últimas. El estetoscopio de fondo queda encima de las fechas y del botón «Ver Agenda».
- **Qué hacer:** Cambiar a «Próximas horas» y llevar la imagen detrás del contenido.
- **Última reprueba:** IT-12 (03/12/2026): Persiste: con el build nuevo el dashboard sigue titulando «Últimas Agendadas: Sin agendas próximas» y el estetoscopio sigue encima del texto. El texto está en el código publicado (prueba [HAL-014] falla). El desarrollador lo informó como corregido.
- **Evidencias:** `EV-IT03-DASHBOARD-01_tarjetas.png`, `EV-IT11-DASHBOARD-02_ultimas_agendadas.png`, `EV-IT12-DASHBOARD-02_ultimas_agendadas.png`
- **Prueba automática:** `modulos/doctor/dashboard.spec.ts:24` — Falla en IT-12. Para repetirla: `npx playwright test -g "HAL-014"` (PowerShell, en `03_TESTING\pruebas`)

### HAL-020 · El panel lateral conserva la sección anterior

**Menor** · prioridad Baja · Confirmado · módulo Documentos · detectado en IT-03

- **Qué se observó:** Al pasar de Agenda (o Chat) a Documentos o Alertas, el panel lateral sigue mostrando el título y el contenido de la sección anterior.
- **Qué hacer:** Actualizar el panel lateral según la sección activa.
- **Última reprueba:** IT-12 (03/12/2026): Persiste: el panel lateral depende del ícono pulsado y no de la ruta. Tras el ícono Agenda, /documents sigue con «Agenda · Pacientes hoy»; abriendo /agenda o /calendar por URL se ve el panel «Dashboard» (prueba [HAL-020] falla).
- **Evidencias:** `EV-IT03-DOCUMENTOS-01_panel_lateral.png`, `EV-IT03-ALERTAS-01_alertas.png`
- **Prueba automática:** `modulos/doctor/documentos_alertas.spec.ts:12` — Falla en IT-12. Para repetirla: `npx playwright test -g "HAL-020"` (PowerShell, en `03_TESTING\pruebas`)

### HAL-024 · Peticiones repetidas al abrir Disponibilidad y Agenda

**Menor** · prioridad Baja · Confirmado · módulo Disponibilidad · detectado en IT-03

- **Qué se observó:** Cada cambio de vista vuelve a pedir Services?types=1, Users/{id}/GetServices y Staffs/User/{id}?size=99999999 (Staffs, 4 veces en la sesión).
- **Qué hacer:** Guardar en caché los catálogos durante la sesión y paginar Staffs.
- **Última reprueba:** IT-12 (03/12/2026): Persiste: el código nuevo sigue pidiendo Equipo médico con size=99999999 (prueba [HAL-024] falla).
- **Evidencias:** `EV-IT03-RED-01_backends_y_credenciales.txt`
- **Prueba automática:** `modulos/doctor/global.spec.ts:66` — Falla en IT-12. Para repetirla: `npx playwright test -g "HAL-024"` (PowerShell, en `03_TESTING\pruebas`)

### HAL-022 · El panel derecho del login es un bloque azul vacío

**Trivial** · prioridad Baja · Confirmado · módulo Login · detectado en IT-03

- **Qué se observó:** La mitad derecha del login es un rectángulo azul sin imagen ni texto.
- **Qué hacer:** Agregar la imagen o el contenido previsto, o quitar el panel.
- **Última reprueba:** IT-12 (03/12/2026): Persiste: el panel derecho del login y de Recuperar contraseña sigue siendo un bloque azul vacío (evidencia de la suite).
- **Evidencias:** `EV-IT03-LOGIN-01_credenciales_precargadas.png`

### HAL-028 · Disponibilidad del facilitador pide médico «para ver sus pacientes»

**Trivial** · prioridad Baja · Confirmado · módulo Disponibilidad · detectado en IT-04

- **Qué se observó:** Antes de elegir un médico, Calendario (Disponibilidad) muestra «Selecciona un médico para ver sus pacientes», el mismo texto de la Agenda, aunque esa vista muestra disponibilidad y no pacientes.
- **Qué hacer:** Usar «Selecciona un médico para ver su disponibilidad».
- **Última reprueba:** IT-12 (03/12/2026): Persiste: Disponibilidad del facilitador, antes de elegir médico, sigue diciendo «Selecciona un médico para ver sus pacientes.» (prueba [HAL-028] falla).
- **Evidencias:** `EV-IT04-FACILITADOR-05_configuracion.png`, `EV-IT10-SEGURIDAD-01_build_codigo_encabezados.txt`, `EV-IT10-FACILITADOR-05_disponibilidad_sin_medico.png`
- **Prueba automática:** `modulos/facilitador/facilitador.spec.ts:106` — Falla en IT-12. Para repetirla: `npx playwright test -g "HAL-028"` (PowerShell, en `03_TESTING\pruebas`)

### HAL-031 · El título de la pestaña de Precios consulta no coincide con su encabezado

**Trivial** · prioridad Baja · Confirmado · módulo Configuración · detectado en IT-04

- **Qué se observó:** Desde IT-10 solo queda Precios: la pestaña dice «Precios de consulta | Medfull» y el encabezado «Precios consulta». (Antes también Tipos: «Tipos de consulta configurados | Medfull» frente a «Tipos de consulta»; corregido en IT-10.)
- **Qué hacer:** Usar el mismo nombre en menú, encabezado y título.
- **Última reprueba:** IT-12 (03/12/2026): Persiste: Precios sigue con la pestaña «Precios de consulta | Medfull» y el encabezado «Precios consulta»; Tipos coincide (prueba [HAL-031] y revisión manual).
- **Evidencias:** `EV-IT10-PRECIOS_CONSULTA-01_seccion.png`
- **Prueba automática:** `modulos/doctor/configuracion.spec.ts:44` — Falla en IT-12. Para repetirla: `npx playwright test -g "HAL-031"` (PowerShell, en `03_TESTING\pruebas`)

### HAL-049 · Avisos y confirmaciones inconsistentes en Configuración

**Trivial** · prioridad Baja · Confirmado · módulo Configuración · detectado en IT-07

- **Qué se observó:** Los avisos dicen «formulario se creó/actualizó/eliminó correctamente.» (minúscula, sin artículo); Preferencias avisa «Perfil se actualizó correctamente.»; crear un grupo de Exámenes no muestra aviso; con nombre vacío solo aparece la burbuja del navegador; y eliminar un grupo usa confirm() nativo, mientras Formularios y Disponibilidad usan el diálogo propio de la app.
- **Qué hacer:** Unificar los textos («El formulario se creó correctamente.»), avisar al crear grupos y usar el mismo diálogo de confirmación en todas las eliminaciones.
- **Última reprueba:** IT-12 (03/12/2026): Persiste: Exámenes sigue sin aviso al crear, con la burbuja del navegador si el nombre está vacío y confirm() nativo al eliminar; Formularios sigue con avisos en minúscula («formulario se creó correctamente.»).
- **Evidencias:** `EV-IT07-ESCRITURAS-01_registro.txt`, `EV-IT09-EXAMENES-01_grupo_creado.png`, `EV-IT11-ESCRITURAS-01_registro.txt`, `EV-IT12-ESCRITURAS-01_registro.txt`

### HAL-029 · El facilitador aparece en su propia lista de médicos

**Sin severidad** · prioridad Baja · Confirmado · módulo Agenda · detectado en IT-04

- **Qué se observó:** El panel de médicos de Agenda, Disponibilidad y Chat incluye la cuenta del propio facilitador («Facilitador Clinic») junto a los médicos que representa. Los botones de la lista no indican cuál está elegido a un lector de pantalla.
- **Qué hacer:** Confirmar si el facilitador debe aparecer; marcar el médico elegido con aria-pressed o aria-current.
- **Última reprueba:** IT-12 (03/12/2026): Persiste: la cuenta del facilitador sigue en su lista de médicos y el médico elegido no se anuncia a un lector de pantalla (prueba [HAL-029] falla).
- **Evidencias:** `EV-IT04-FACILITADOR-02_agenda_medico.png`
- **Prueba automática:** `modulos/facilitador/facilitador.spec.ts:119` — Falla en IT-12. Para repetirla: `npx playwright test -g "HAL-029"` (PowerShell, en `03_TESTING\pruebas`)
