# Hallazgos abiertos para corregir

Generado el 01/12/2026 desde `03_TESTING/datos` · última iteración **IT-11** (2026-12-01) sobre build index-CWtV5LlP · 26 hallazgos activos.

Un hallazgo que corrigen dos equipos aparece en los dos. Las evidencias están en `03_TESTING/evidencias/`; el detalle completo y el historial, en el panel (`index.html`, sección Hallazgos).

| Quién corrige | Hallazgos | IDs |
|---|---|---|
| Servidor de identidad | 3 | HAL-041, HAL-046, HAL-047 |
| Backend (API) | 5 | HAL-026, HAL-033, HAL-036, HAL-042, HAL-045 |
| Infraestructura (Azure) | 3 | HAL-032, HAL-034, HAL-035 |
| Frontend | 20 | HAL-011, HAL-026, HAL-033, HAL-036, HAL-038, HAL-041, HAL-013, HAL-019, HAL-039, HAL-045, HAL-014, HAL-020, HAL-024, HAL-018, HAL-022, HAL-028, HAL-031, HAL-037, HAL-049, HAL-029 |

## Servidor de identidad

### HAL-041 · El código público del frontend trae el identityClientSecret

**Normal** · prioridad Alta · Impacto por confirmar · módulo Seguridad · detectado en IT-07 · corrigen: Servidor de identidad y Frontend

- **Qué se observó:** La configuración del bundle index-C8kCgWpM.js incluye identityClientSecret junto a adminUrl y medfullUrl. Cualquiera que abra la página puede leer la clave del cliente WebMedicClient, y el login la envía en cada inicio y renovación de sesión. Confirmado: la clave es pública. Por confirmar: qué permite por sí sola; el servidor anuncia client_credentials en sus metadatos, pero no se verificó si este cliente lo tiene habilitado. No se copió el valor ni se probó usarlo.
- **Por qué importa:** Una app que corre en el navegador no puede guardar secretos: cualquiera que abra la página lee la clave y puede presentarse como la aplicación ante el servidor de identidad. Si ese cliente admite client_credentials, la clave daría acceso a las APIs sin usuario; eso no se ha comprobado. Severidad Normal desde IT-08 por decisión del responsable del testing (QA); el secreto es del servidor de identidad de producción, así que vuelve a Crítica si se confirma client_credentials.
- **Qué hacer:** Servidor de identidad: convertir WebMedicClient en cliente público con authorization_code + PKCE y revisar si tiene client_credentials. Frontend: cambiar el login a ese flujo y quitar el secreto de la configuración. Después, rotar el secreto.
- **Última reprueba:** IT-10 (01/12/2026): Persiste: el build nuevo sigue publicando identityClientSecret con valor (suite; valor no leído). Sigue en Normal con impacto por confirmar. IT-11 (01/12/2026, build index-CWtV5LlP): Persiste: el build nuevo sigue publicando identityClientSecret con valor (suite; valor no leído). Sigue en Normal con impacto por confirmar.
- **Evidencias:** `EV-IT07-HAL-041_secreto_cliente_identidad.txt`, `EV-IT07-IDENTIDAD-03_registro_diagnostico.txt`, `EV-IT08-SEGURIDAD-01_build_encabezados_identidad.txt`
- **Prueba automática:** `modulos/publico/identidad.spec.ts:14` — Falla en IT-11. Para repetirla: `npx playwright test -g "HAL-041"` (PowerShell, en `03_TESTING\pruebas`)

### HAL-046 · El registro público del servidor de identidad está roto y abierto

**Normal** · prioridad Alta · Confirmado · módulo Seguridad · detectado en IT-07

- **Qué se observó:** https://dsalud-identity-prod.azurewebsites.net/Account/Register es una plantilla de 2018 pública. Su formulario responde 415, por lo que el registro web no funciona; detrás, el mismo endpoint acepta JSON sin sesión ni antiforgery y responde 500 «error when registering» ante datos vacíos. No se ve CAPTCHA ni límites.
- **Por qué importa:** Hay un endpoint público que crea usuarios sin CAPTCHA ni sesión. Hoy falla con error 500; si se arregla tal como está, quedaría abierto a registros automáticos.
- **Qué hacer:** Quitar la página de registro si no se usa; si el registro de pacientes debe existir, protegerlo con CAPTCHA validado en el backend, límites por correo y origen, validación con 400 y verificación de correo.
- **Última reprueba:** IT-10 (01/12/2026): Persiste: /Account/Register sigue público con el formulario de registro (suite y revisión HTTP). IT-11 (01/12/2026, build index-CWtV5LlP): Persiste: /Account/Register sigue público con el formulario de registro (suite y revisión HTTP).
- **Evidencias:** `EV-IT07-IDENTIDAD-01_registro_publico.png`, `EV-IT07-IDENTIDAD-02_registro_error_415.png`, `EV-IT07-IDENTIDAD-03_registro_diagnostico.txt`
- **Prueba automática:** `modulos/publico/identidad.spec.ts:27` — Falla en IT-11. Para repetirla: `npx playwright test -g "HAL-046"` (PowerShell, en `03_TESTING\pruebas`)

### HAL-047 · El servidor de identidad no tiene encabezados de seguridad y acepta flujos antiguos

**Normal** · prioridad Media · Confirmado · módulo Seguridad · detectado en IT-07

- **Qué se observó:** dsalud-identity-prod responde sin Strict-Transport-Security, Content-Security-Policy ni X-Frame-Options, expone X-Powered-By: ASP.NET y Kestrel, usa jQuery 2.2.0 y Bootstrap 3.3.7, y anuncia los flujos implicit y password (desaconsejados). La cookie de TempData no es Secure ni HttpOnly.
- **Por qué importa:** El servidor que entrega las sesiones de todos los usuarios no tiene las protecciones básicas del navegador y mantiene flujos de login que las guías actuales desaconsejan.
- **Qué hacer:** Agregar HSTS, CSP y frame-ancestors, quitar X-Powered-By, actualizar o quitar las librerías de la plantilla y deshabilitar implicit y password si ningún cliente los necesita.
- **Última reprueba:** IT-10 (01/12/2026): Persiste: el servidor de identidad sigue sin HSTS ni CSP, con X-Powered-By y anunciando implicit y password (suite y revisión HTTP). IT-11 (01/12/2026, build index-CWtV5LlP): Persiste: el servidor de identidad sigue sin HSTS ni CSP, con X-Powered-By y anunciando implicit y password (suite y revisión HTTP).
- **Evidencias:** `EV-IT07-IDENTIDAD-03_registro_diagnostico.txt`
- **Prueba automática:** `modulos/publico/identidad.spec.ts:34` — Falla en IT-11. Para repetirla: `npx playwright test -g "HAL-047"` (PowerShell, en `03_TESTING\pruebas`)


## Backend (API)

### HAL-026 · El facilitador abre por URL las secciones exclusivas del médico

**Normal** · prioridad Alta · Confirmado · módulo Configuración · detectado en IT-04 · corrigen: Frontend y Backend (API)

- **Qué se observó:** El menú de Configuración del facilitador muestra solo Información personal, Preferencias y Equipo médico, pero /ingresos, /consultation-types, /consultation-prices y /formularios/atencion se abren escribiendo la URL (con datos vacíos de la propia cuenta del facilitador). En IT-06 también abre Cuestionarios, Recetas y Exámenes predeterminados.
- **Por qué importa:** El facilitador entra a secciones exclusivas del médico escribiendo la URL. Hoy solo ve datos vacíos de su propia cuenta; si el backend tampoco valida el rol, la misma vía mostraría datos del médico.
- **Qué hacer:** Proteger las rutas por rol (guardia de rutas) y redirigir al dashboard o mostrar «sin acceso».
- **Última reprueba:** IT-10 (01/12/2026): Persiste: el facilitador sigue abriendo por URL las 7 secciones exclusivas del médico (suite). IT-11 (01/12/2026, build index-CWtV5LlP): Persiste: el facilitador sigue abriendo por URL las 7 secciones exclusivas del médico (suite).
- **Evidencias:** `EV-IT04-FACILITADOR-06_ingresos_por_url.png`, `EV-IT04-FACILITADOR-07_tipos_consulta_por_url.png`
- **Prueba automática:** `modulos/facilitador/facilitador.spec.ts:86` — Falla en IT-11. Para repetirla: `npx playwright test -g "HAL-026"` (PowerShell, en `03_TESTING\pruebas`)

### HAL-033 · La sesión completa (tokens y datos personales) queda en sessionStorage

**Normal** · prioridad Alta · Confirmado · módulo Seguridad · detectado en IT-05 · corrigen: Frontend y Backend (API)

- **Qué se observó:** sessionStorage.authState guarda el accessToken (JWT de 24 h), el refreshToken y datos del usuario: documento de identidad, fecha de nacimiento, género y correo. Cualquier script de la página puede leerlos y renovar la sesión fuera del navegador.
- **Por qué importa:** Cualquier script que corra en la página puede copiar el token y el refresh token y seguir usando la sesión desde otro equipo. También deja expuestos datos personales del usuario.
- **Qué hacer:** Dejar el refresh token fuera del alcance de scripts (cookie HttpOnly, Secure y SameSite emitida por el backend, o un backend-for-frontend), acortar la vida del access token y no guardar datos personales que la interfaz no necesita.
- **Última reprueba:** IT-10 (01/12/2026): Persiste: sessionStorage sigue guardando refreshToken y datos personales (suite). IT-11 (01/12/2026, build index-CWtV5LlP): Persiste: sessionStorage sigue guardando refreshToken y datos personales (suite).
- **Evidencias:** `EV-IT05-SESION-01_estructura_authState.txt`
- **Prueba automática:** `modulos/doctor/sesion.spec.ts:14` — Falla en IT-11. Para repetirla: `npx playwright test -g "HAL-033"` (PowerShell, en `03_TESTING\pruebas`)

### HAL-036 · Recuperar contraseña: el reCAPTCHA no funciona en QA

**Normal** · prioridad Alta · Impacto por confirmar · módulo Seguridad · detectado en IT-05 · corrigen: Frontend y Backend (API)

- **Qué se observó:** En /auth/forgot-password el reCAPTCHA no se puede resolver. Hasta IT-08 el componente llamaba a grecaptcha.render con la clave de sitio vacía, el widget no se dibujaba y al abrir la página aparecía «No pudimos procesar tu solicitud. Intenta nuevamente.». Desde IT-10 (build index-Cs20SF_c) la clave viene configurada y ese aviso ya no sale, pero el widget muestra «ERROR para el propietario del sitio: El dominio no es válido para la clave del sitio»: la clave no autoriza el dominio proud-river. No se envió ninguna solicitud: falta confirmar si el backend exige y valida el CAPTCHA antes de mandar el código.
- **Por qué importa:** Con el CAPTCHA inservible, el usuario de QA no puede completar la recuperación de contraseña. Si además el backend no valida el CAPTCHA, cualquiera podría pedir códigos de recuperación en masa; eso no se comprobó porque no se envió ninguna solicitud.
- **Qué hacer:** Agregar el dominio proud-river-0dbcd9e0f.5.azurestaticapps.net a la clave en la consola de reCAPTCHA (o usar una clave de QA que lo admita) y confirmar que el backend valida el token y el dominio antes de enviar el código (guía §2).
- **Última reprueba:** IT-10 (01/12/2026): Cambio parcial: el build nuevo ya trae la clave de sitio y la página no muestra el aviso de error al abrirse, pero el widget dice «ERROR para el propietario del sitio: El dominio no es válido para la clave del sitio»: la clave no autoriza el dominio proud-river y el CAPTCHA no se puede resolver. La prueba automática pasaba porque solo miraba que el widget apareciera; se ajustó para detectar ese error. No se envió ninguna solicitud. IT-11 (01/12/2026, build index-CWtV5LlP): Persiste igual que en IT-10: el widget de reCAPTCHA sigue diciendo «ERROR para el propietario del sitio: El dominio no es válido para la clave del sitio» (suite). Falta autorizar el dominio de QA en la clave.
- **Evidencias:** `EV-IT05-RECUPERACION-01_error_al_cargar_sin_recaptcha.png`, `EV-IT05-RECUPERACION-02_recaptcha_sin_clave.txt`, `EV-IT10-RECUPERACION-02_recaptcha_visible.png`, `EV-IT11-RECUPERACION-02_recaptcha.png`
- **Prueba automática:** `modulos/publico/seguridad.spec.ts:61` — Falla en IT-11. Para repetirla: `npx playwright test -g "HAL-036"` (PowerShell, en `03_TESTING\pruebas`)

### HAL-042 · La API de usuarios acepta cambiar campos de auditoría (CreatedAt)

**Normal** · prioridad Alta · Confirmado · módulo Seguridad · detectado en IT-07

- **Qué se observó:** PATCH /admin/v2/api/Users/{id} acepta JSON Patch sobre cualquier ruta: un cambio que mezcla un campo permitido (IsNotificationSoundActive) y uno de auditoría (CreatedAt) respondió 200 y CreatedAt quedó en 1999-12-31. Se restauró. No se probaron roles, identificadores ni membresías, que podrían estar igual de expuestos.
- **Por qué importa:** El backend aplica cualquier cambio que el usuario envíe sobre su propio registro, incluso en campos que solo el sistema debería tocar. Si lo mismo vale para roles o membresías, un usuario podría darse permisos; eso no se probó.
- **Qué hacer:** Aplicar en el backend una lista blanca de rutas editables por el titular; rechazar completo un patch con rutas prohibidas (auditoría, identidad, roles, membresías) y probarlo con una prueba automática del equipo.
- **Última reprueba:** IT-10 (01/12/2026): Persiste: PATCH /admin/v2/api/Users/{id} sigue aceptando /CreatedAt (cambió a 1999-12-31 y se restauró el valor original). IT-11 (01/12/2026, build index-CWtV5LlP): Persiste: PATCH /admin/v2/api/Users/{id} sigue aceptando /CreatedAt (cambió a 1999-12-31 y se restauró el valor original).
- **Evidencias:** `EV-IT07-ESCRITURAS-01_registro.txt`, `EV-IT09-ESCRITURAS-01_registro.txt`, `EV-IT10-ESCRITURAS-01_registro.txt`, `EV-IT11-ESCRITURAS-01_registro.txt`

### HAL-045 · Editar disponibilidad con término anterior al inicio informa éxito sin guardar

**Menor** · prioridad Media · Confirmado · módulo Disponibilidad · detectado en IT-07 · corrigen: Frontend y Backend (API)

- **Qué se observó:** El selector Hora término ofrece todas las horas. Con término 21:00 e inicio 22:00 se envía el PATCH, el backend responde 204 sin cambiar el bloque y la interfaz dice «Disponibilidad se actualizó correctamente.». Desde IT-11 la validación existe al agregar, pero no al editar.
- **Qué hacer:** Filtrar las horas de término posteriores al inicio y tratar el 204 sin cambios como error con su mensaje.
- **Última reprueba:** IT-10 (01/12/2026): Persiste: término 21:00 con inicio 22:00 da PATCH 204, la interfaz informa éxito y el bloque no cambia; el selector de término sigue sin filtrar horas. IT-11 (01/12/2026, build index-CWtV5LlP): Cambio parcial: al AGREGAR, un término anterior al inicio ya muestra «La hora de término debe ser posterior a la hora de inicio.» y no envía nada. Al EDITAR sigue igual: PATCH 204, aviso de éxito y el bloque no cambia. El selector de término sigue sin filtrar (ahora cada 15 minutos).
- **Evidencias:** `EV-IT07-DISPONIBILIDAD-08_termino_antes_de_inicio.png`, `EV-IT07-ESCRITURAS-01_registro.txt`, `EV-IT09-DISPONIBILIDAD-04_termino_antes_de_inicio.png`, `EV-IT10-DISPONIBILIDAD-03_termino_antes_de_inicio.png`, `EV-IT11-DISPONIBILIDAD-03_termino_antes_de_inicio.png`, `EV-IT11-DISPONIBILIDAD-04_agregar_termino_antes_de_inicio.png`


## Infraestructura (Azure)

### HAL-032 · Sin Content-Security-Policy ni protección contra framing

**Normal** · prioridad Alta · Confirmado · módulo Seguridad · detectado en IT-05

- **Qué se observó:** El documento HTML no entrega Content-Security-Policy (ni en encabezados ni en <meta>), ni X-Frame-Options o frame-ancestors. Cualquier script inyectado se ejecuta sin restricción y la app se puede incrustar en otro sitio. Con la sesión en sessionStorage (HAL-033), una inyección de script permite robar la sesión.
- **Por qué importa:** Sin Content-Security-Policy, un script inyectado corre sin restricciones y puede leer la sesión guardada (HAL-033). Sin protección de framing, la app se puede incrustar en otro sitio para engañar al usuario.
- **Qué hacer:** Definir la CSP en staticwebapp.config.json (globalHeaders): inventariar orígenes (dsaludprod.azure-api.net, emisor de identidad, reCAPTCHA de Google, fuentes), restringir script-src y agregar frame-ancestors 'none'. Probar login, reCAPTCHA y adjuntos. Una política solo Report-Only queda pendiente de aplicación.
- **Última reprueba:** IT-10 (01/12/2026): Persiste: sin Content-Security-Policy ni X-Frame-Options (suite y revisión HTTP). IT-11 (01/12/2026, build index-CWtV5LlP): Persiste: sin Content-Security-Policy ni X-Frame-Options (suite y revisión HTTP).
- **Evidencias:** `EV-IT05-SEGURIDAD-01_encabezados_http.txt`
- **Prueba automática:** `modulos/publico/seguridad.spec.ts:31` — Falla en IT-11. Para repetirla: `npx playwright test -g "HAL-032"` (PowerShell, en `03_TESTING\pruebas`)

### HAL-034 · La API acepta peticiones de cualquier origen (CORS *)

**Menor** · prioridad Media · Confirmado · módulo Seguridad · detectado en IT-05

- **Qué se observó:** Las respuestas y el preflight de dsaludprod.azure-api.net devuelven Access-Control-Allow-Origin: * y autorizan el encabezado authorization para un origen ajeno. Como la sesión usa tokens Bearer y no cookies, un sitio ajeno solo puede llamar a la API si obtiene el token (ver HAL-033).
- **Qué hacer:** Restringir CORS en API Management a los orígenes de la aplicación (QA y producción).
- **Última reprueba:** IT-10 (01/12/2026): Persiste: la API sigue respondiendo Access-Control-Allow-Origin: * a un origen ajeno (suite y revisión HTTP). IT-11 (01/12/2026, build index-CWtV5LlP): Persiste: la API sigue respondiendo Access-Control-Allow-Origin: * a un origen ajeno (suite y revisión HTTP).
- **Evidencias:** `EV-IT05-SEGURIDAD-01_encabezados_http.txt`
- **Prueba automática:** `modulos/publico/seguridad.spec.ts:51` — Falla en IT-11. Para repetirla: `npx playwright test -g "HAL-034"` (PowerShell, en `03_TESTING\pruebas`)

### HAL-035 · Respuestas de error del sitio y de la API sin nosniff ni HSTS

**Menor** · prioridad Baja · Confirmado · módulo Seguridad · detectado en IT-05

- **Qué se observó:** index.html, JS y CSS traen X-Content-Type-Options: nosniff y HSTS, pero las respuestas 404 del sitio (recurso inexistente, favicon) y las de la API no los traen. La API además expone X-Powered-By: ASP.NET y por http:// responde 404 en vez de redirigir.
- **Qué hacer:** Aplicar nosniff (y HSTS) también a las respuestas de error del sitio y en una política global de API Management; quitar X-Powered-By.
- **Última reprueba:** IT-10 (01/12/2026): Persiste: el 404 del sitio y las respuestas de la API siguen sin nosniff; http:// de la API responde 404 (suite y revisión HTTP). IT-11 (01/12/2026, build index-CWtV5LlP): Persiste: el 404 del sitio y las respuestas de la API siguen sin nosniff (suite y revisión HTTP).
- **Evidencias:** `EV-IT05-SEGURIDAD-01_encabezados_http.txt`
- **Prueba automática:** `modulos/publico/seguridad.spec.ts:40` — Falla en IT-11. Para repetirla: `npx playwright test -g "HAL-035"` (PowerShell, en `03_TESTING\pruebas`)


## Frontend

### HAL-011 · El frontend mezcla el backend de producción y el de prueba

**Normal** · prioridad Alta · Confirmado · módulo Global · detectado en IT-03

- **Qué se observó:** En la misma sesión, el dashboard llama a /medfull/v2/api/MedicalCares/GetAgendaForDisplay y la Agenda a /medfull-test-cus/v2/api/.../AttendToday. El token lo emite dsalud-identity-prod y el chat apunta a dsalud-comm-prod. No queda claro con qué datos trabaja el ambiente.
- **Por qué importa:** En QA, parte de la app lee y escribe en el backend de producción. Los resultados de las pruebas no muestran un solo ambiente y una acción de prueba puede tocar datos reales.
- **Qué hacer:** Definir una sola configuración de API por ambiente y documentar contra qué backend trabaja proud-river.
- **Última reprueba:** IT-10 (01/12/2026): Persiste: el dashboard y la Agenda siguen pidiendo MedicalCares/GetAgendaForDisplay al backend de producción (/medfull/v2); el build nuevo sigue apuntando a medfull/v2 y medfull-test-cus (suite y revisión manual). IT-11 (01/12/2026, build index-CWtV5LlP): Persiste: el dashboard y la Agenda siguen pidiendo MedicalCares/GetAgendaForDisplay a /medfull/v2 (producción) (suite).
- **Evidencias:** `EV-IT03-RED-01_backends_y_credenciales.txt`
- **Prueba automática:** `modulos/doctor/global.spec.ts:22` — Falla en IT-11. Para repetirla: `npx playwright test -g "HAL-011"` (PowerShell, en `03_TESTING\pruebas`)

### HAL-026 · El facilitador abre por URL las secciones exclusivas del médico

**Normal** · prioridad Alta · Confirmado · módulo Configuración · detectado en IT-04 · corrigen: Frontend y Backend (API)

- **Qué se observó:** El menú de Configuración del facilitador muestra solo Información personal, Preferencias y Equipo médico, pero /ingresos, /consultation-types, /consultation-prices y /formularios/atencion se abren escribiendo la URL (con datos vacíos de la propia cuenta del facilitador). En IT-06 también abre Cuestionarios, Recetas y Exámenes predeterminados.
- **Por qué importa:** El facilitador entra a secciones exclusivas del médico escribiendo la URL. Hoy solo ve datos vacíos de su propia cuenta; si el backend tampoco valida el rol, la misma vía mostraría datos del médico.
- **Qué hacer:** Proteger las rutas por rol (guardia de rutas) y redirigir al dashboard o mostrar «sin acceso».
- **Última reprueba:** IT-10 (01/12/2026): Persiste: el facilitador sigue abriendo por URL las 7 secciones exclusivas del médico (suite). IT-11 (01/12/2026, build index-CWtV5LlP): Persiste: el facilitador sigue abriendo por URL las 7 secciones exclusivas del médico (suite).
- **Evidencias:** `EV-IT04-FACILITADOR-06_ingresos_por_url.png`, `EV-IT04-FACILITADOR-07_tipos_consulta_por_url.png`
- **Prueba automática:** `modulos/facilitador/facilitador.spec.ts:86` — Falla en IT-11. Para repetirla: `npx playwright test -g "HAL-026"` (PowerShell, en `03_TESTING\pruebas`)

### HAL-033 · La sesión completa (tokens y datos personales) queda en sessionStorage

**Normal** · prioridad Alta · Confirmado · módulo Seguridad · detectado en IT-05 · corrigen: Frontend y Backend (API)

- **Qué se observó:** sessionStorage.authState guarda el accessToken (JWT de 24 h), el refreshToken y datos del usuario: documento de identidad, fecha de nacimiento, género y correo. Cualquier script de la página puede leerlos y renovar la sesión fuera del navegador.
- **Por qué importa:** Cualquier script que corra en la página puede copiar el token y el refresh token y seguir usando la sesión desde otro equipo. También deja expuestos datos personales del usuario.
- **Qué hacer:** Dejar el refresh token fuera del alcance de scripts (cookie HttpOnly, Secure y SameSite emitida por el backend, o un backend-for-frontend), acortar la vida del access token y no guardar datos personales que la interfaz no necesita.
- **Última reprueba:** IT-10 (01/12/2026): Persiste: sessionStorage sigue guardando refreshToken y datos personales (suite). IT-11 (01/12/2026, build index-CWtV5LlP): Persiste: sessionStorage sigue guardando refreshToken y datos personales (suite).
- **Evidencias:** `EV-IT05-SESION-01_estructura_authState.txt`
- **Prueba automática:** `modulos/doctor/sesion.spec.ts:14` — Falla en IT-11. Para repetirla: `npx playwright test -g "HAL-033"` (PowerShell, en `03_TESTING\pruebas`)

### HAL-036 · Recuperar contraseña: el reCAPTCHA no funciona en QA

**Normal** · prioridad Alta · Impacto por confirmar · módulo Seguridad · detectado en IT-05 · corrigen: Frontend y Backend (API)

- **Qué se observó:** En /auth/forgot-password el reCAPTCHA no se puede resolver. Hasta IT-08 el componente llamaba a grecaptcha.render con la clave de sitio vacía, el widget no se dibujaba y al abrir la página aparecía «No pudimos procesar tu solicitud. Intenta nuevamente.». Desde IT-10 (build index-Cs20SF_c) la clave viene configurada y ese aviso ya no sale, pero el widget muestra «ERROR para el propietario del sitio: El dominio no es válido para la clave del sitio»: la clave no autoriza el dominio proud-river. No se envió ninguna solicitud: falta confirmar si el backend exige y valida el CAPTCHA antes de mandar el código.
- **Por qué importa:** Con el CAPTCHA inservible, el usuario de QA no puede completar la recuperación de contraseña. Si además el backend no valida el CAPTCHA, cualquiera podría pedir códigos de recuperación en masa; eso no se comprobó porque no se envió ninguna solicitud.
- **Qué hacer:** Agregar el dominio proud-river-0dbcd9e0f.5.azurestaticapps.net a la clave en la consola de reCAPTCHA (o usar una clave de QA que lo admita) y confirmar que el backend valida el token y el dominio antes de enviar el código (guía §2).
- **Última reprueba:** IT-10 (01/12/2026): Cambio parcial: el build nuevo ya trae la clave de sitio y la página no muestra el aviso de error al abrirse, pero el widget dice «ERROR para el propietario del sitio: El dominio no es válido para la clave del sitio»: la clave no autoriza el dominio proud-river y el CAPTCHA no se puede resolver. La prueba automática pasaba porque solo miraba que el widget apareciera; se ajustó para detectar ese error. No se envió ninguna solicitud. IT-11 (01/12/2026, build index-CWtV5LlP): Persiste igual que en IT-10: el widget de reCAPTCHA sigue diciendo «ERROR para el propietario del sitio: El dominio no es válido para la clave del sitio» (suite). Falta autorizar el dominio de QA en la clave.
- **Evidencias:** `EV-IT05-RECUPERACION-01_error_al_cargar_sin_recaptcha.png`, `EV-IT05-RECUPERACION-02_recaptcha_sin_clave.txt`, `EV-IT10-RECUPERACION-02_recaptcha_visible.png`, `EV-IT11-RECUPERACION-02_recaptcha.png`
- **Prueba automática:** `modulos/publico/seguridad.spec.ts:61` — Falla en IT-11. Para repetirla: `npx playwright test -g "HAL-036"` (PowerShell, en `03_TESTING\pruebas`)

### HAL-038 · «Ver ficha clínica» abre una pestaña nueva que cae en el login

**Normal** · prioridad Alta · Confirmado · módulo Ficha clínica · detectado en IT-06

- **Qué se observó:** En Agenda → hora → «Ver datos del paciente», el enlace «Ver ficha clínica» tiene target="_blank" y rel="noopener noreferrer". La pestaña nueva no recibe la sesión (vive en sessionStorage, que es por pestaña) y llega a /auth/login. El médico no puede abrir la ficha desde la Agenda; abierta en la misma pestaña sí carga.
- **Qué hacer:** Abrir la ficha en la misma pestaña (navegación del router) o, si se mantiene la pestaña nueva, resolver la sesión en un mecanismo compartido entre pestañas sin exponer tokens a scripts (ver HAL-033).
- **Última reprueba:** IT-10 (01/12/2026): No probado: no hay horas agendadas en la semana actual para abrir la ficha (suite). IT-11 (01/12/2026, build index-CWtV5LlP): Cambio en el código, sin comprobar en pantalla: «Ver ficha clínica» ahora es un enlace interno (misma pestaña, RouterLink a clinical-record) y ya no lleva target="_blank". No hay horas agendadas en la semana actual para abrir la ficha y confirmarlo.
- **Evidencias:** `EV-IT06-FICHA-02_enlace_nueva_pestana_y_404.txt`, `EV-IT11-SEGURIDAD-01_build_codigo_encabezados.txt`
- **Prueba automática:** `modulos/doctor/ficha_clinica.spec.ts:38` — Omitida en IT-11. Para repetirla: `npx playwright test -g "HAL-038"` (PowerShell, en `03_TESTING\pruebas`)

### HAL-041 · El código público del frontend trae el identityClientSecret

**Normal** · prioridad Alta · Impacto por confirmar · módulo Seguridad · detectado en IT-07 · corrigen: Servidor de identidad y Frontend

- **Qué se observó:** La configuración del bundle index-C8kCgWpM.js incluye identityClientSecret junto a adminUrl y medfullUrl. Cualquiera que abra la página puede leer la clave del cliente WebMedicClient, y el login la envía en cada inicio y renovación de sesión. Confirmado: la clave es pública. Por confirmar: qué permite por sí sola; el servidor anuncia client_credentials en sus metadatos, pero no se verificó si este cliente lo tiene habilitado. No se copió el valor ni se probó usarlo.
- **Por qué importa:** Una app que corre en el navegador no puede guardar secretos: cualquiera que abra la página lee la clave y puede presentarse como la aplicación ante el servidor de identidad. Si ese cliente admite client_credentials, la clave daría acceso a las APIs sin usuario; eso no se ha comprobado. Severidad Normal desde IT-08 por decisión del responsable del testing (QA); el secreto es del servidor de identidad de producción, así que vuelve a Crítica si se confirma client_credentials.
- **Qué hacer:** Servidor de identidad: convertir WebMedicClient en cliente público con authorization_code + PKCE y revisar si tiene client_credentials. Frontend: cambiar el login a ese flujo y quitar el secreto de la configuración. Después, rotar el secreto.
- **Última reprueba:** IT-10 (01/12/2026): Persiste: el build nuevo sigue publicando identityClientSecret con valor (suite; valor no leído). Sigue en Normal con impacto por confirmar. IT-11 (01/12/2026, build index-CWtV5LlP): Persiste: el build nuevo sigue publicando identityClientSecret con valor (suite; valor no leído). Sigue en Normal con impacto por confirmar.
- **Evidencias:** `EV-IT07-HAL-041_secreto_cliente_identidad.txt`, `EV-IT07-IDENTIDAD-03_registro_diagnostico.txt`, `EV-IT08-SEGURIDAD-01_build_encabezados_identidad.txt`
- **Prueba automática:** `modulos/publico/identidad.spec.ts:14` — Falla en IT-11. Para repetirla: `npx playwright test -g "HAL-041"` (PowerShell, en `03_TESTING\pruebas`)

### HAL-013 · La tarjeta «Disponibilidad» del dashboard cuenta horas agendadas

**Normal** · prioridad Media · Confirmado · módulo Dashboard · detectado en IT-03

- **Qué se observó:** Total y Nuevos vienen de TotalCount y NewCount de GetAgendaForDisplay, el endpoint de las horas agendadas; no reflejan los bloques de disponibilidad.
- **Qué hacer:** Alimentar la tarjeta desde Availabilities o renombrarla y explicar qué cuentan Total y Nuevos.
- **Última reprueba:** IT-10 (01/12/2026): Persiste: la tarjeta «Disponibilidad» muestra «6 Total · 0 Nuevos», que es TotalCount de GetAgendaForDisplay (horas agendadas, en producción); la semana tiene 4 bloques de disponibilidad (revisión manual). IT-11 (01/12/2026, build index-CWtV5LlP): Persiste: la tarjeta «Disponibilidad» sigue mostrando «6 Total · 0 Nuevos» (horas agendadas) (revisión manual).
- **Evidencias:** `EV-IT03-DASHBOARD-01_tarjetas.png`, `EV-IT03-RED-01_backends_y_credenciales.txt`, `EV-IT10-ESCRITURAS-01_registro.txt`

### HAL-019 · Horas agendadas cercanas se superponen y el texto queda cortado

**Menor** · prioridad Media · Confirmado · módulo Agenda · detectado en IT-03

- **Qué se observó:** En la Agenda semanal, las horas de 04:00 y 04:15 del mismo día se dibujan una sobre otra y su texto queda cortado.
- **Qué hacer:** Altura mínima para los eventos o mostrarlos lado a lado.
- **Última reprueba:** IT-10 (01/12/2026): No probado: no hay horas agendadas en la semana actual. IT-11 (01/12/2026, build index-CWtV5LlP): No probado: no hay horas agendadas en la semana actual.
- **Evidencias:** `EV-IT03-AGENDA-01_horas_agendadas.png`

### HAL-039 · La Ficha clínica deja un 404 sin manejar

**Menor** · prioridad Media · Confirmado · módulo Ficha clínica · detectado en IT-06

- **Qué se observó:** Al abrir la ficha, GET Forms/Type/5/User/{id}/Default responde 404 y la consola muestra «AxiosError: Request failed with status code 404» sin capturar. El resto de la ficha carga.
- **Qué hacer:** Tratar la ausencia de formulario predeterminado como un caso normal (respuesta vacía o 204, o capturar el 404 en el frontend).
- **Última reprueba:** IT-10 (01/12/2026): No probado: no hay horas agendadas en la semana actual para abrir la ficha (suite). IT-11 (01/12/2026, build index-CWtV5LlP): No probado: no hay horas agendadas en la semana actual. En el código, el error de Forms/Type/5/User/{id}/Default ahora muestra un aviso, pero se vuelve a lanzar; falta ver si la consola sigue mostrando el AxiosError.
- **Evidencias:** `EV-IT06-FICHA-02_enlace_nueva_pestana_y_404.txt`
- **Prueba automática:** `modulos/doctor/ficha_clinica.spec.ts:43` — Omitida en IT-11. Para repetirla: `npx playwright test -g "HAL-039"` (PowerShell, en `03_TESTING\pruebas`)

### HAL-045 · Editar disponibilidad con término anterior al inicio informa éxito sin guardar

**Menor** · prioridad Media · Confirmado · módulo Disponibilidad · detectado en IT-07 · corrigen: Frontend y Backend (API)

- **Qué se observó:** El selector Hora término ofrece todas las horas. Con término 21:00 e inicio 22:00 se envía el PATCH, el backend responde 204 sin cambiar el bloque y la interfaz dice «Disponibilidad se actualizó correctamente.». Desde IT-11 la validación existe al agregar, pero no al editar.
- **Qué hacer:** Filtrar las horas de término posteriores al inicio y tratar el 204 sin cambios como error con su mensaje.
- **Última reprueba:** IT-10 (01/12/2026): Persiste: término 21:00 con inicio 22:00 da PATCH 204, la interfaz informa éxito y el bloque no cambia; el selector de término sigue sin filtrar horas. IT-11 (01/12/2026, build index-CWtV5LlP): Cambio parcial: al AGREGAR, un término anterior al inicio ya muestra «La hora de término debe ser posterior a la hora de inicio.» y no envía nada. Al EDITAR sigue igual: PATCH 204, aviso de éxito y el bloque no cambia. El selector de término sigue sin filtrar (ahora cada 15 minutos).
- **Evidencias:** `EV-IT07-DISPONIBILIDAD-08_termino_antes_de_inicio.png`, `EV-IT07-ESCRITURAS-01_registro.txt`, `EV-IT09-DISPONIBILIDAD-04_termino_antes_de_inicio.png`, `EV-IT10-DISPONIBILIDAD-03_termino_antes_de_inicio.png`, `EV-IT11-DISPONIBILIDAD-03_termino_antes_de_inicio.png`, `EV-IT11-DISPONIBILIDAD-04_agregar_termino_antes_de_inicio.png`

### HAL-014 · «Últimas Agendadas» muestra horas futuras y la imagen tapa el texto

**Menor** · prioridad Baja · Confirmado · módulo Dashboard · detectado en IT-03

- **Qué se observó:** La lista muestra las próximas horas, no las últimas. El estetoscopio de fondo queda encima de las fechas y del botón «Ver Agenda».
- **Qué hacer:** Cambiar a «Próximas horas» y llevar la imagen detrás del contenido.
- **Última reprueba:** IT-10 (01/12/2026): Persiste: el dashboard sigue titulando «Últimas Agendadas» (suite). IT-11 (01/12/2026, build index-CWtV5LlP): Persiste: el dashboard sigue titulando «Últimas Agendadas» (suite).
- **Evidencias:** `EV-IT03-DASHBOARD-01_tarjetas.png`
- **Prueba automática:** `modulos/doctor/dashboard.spec.ts:24` — Falla en IT-11. Para repetirla: `npx playwright test -g "HAL-014"` (PowerShell, en `03_TESTING\pruebas`)

### HAL-020 · El panel lateral conserva la sección anterior

**Menor** · prioridad Baja · Confirmado · módulo Documentos · detectado en IT-03

- **Qué se observó:** Al pasar de Agenda (o Chat) a Documentos o Alertas, el panel lateral sigue mostrando el título y el contenido de la sección anterior.
- **Qué hacer:** Actualizar el panel lateral según la sección activa.
- **Última reprueba:** IT-10 (01/12/2026): Persiste: después de la Agenda, /documents y /alerts siguen mostrando el panel «Agenda · Pacientes hoy». Entrando por el menú del Dashboard el panel es el correcto (suite y revisión manual). IT-11 (01/12/2026, build index-CWtV5LlP): Persiste: después de la Agenda, /documents y /alerts (y también /calendar) siguen mostrando el panel «Agenda · Pacientes hoy» (suite y revisión manual).
- **Evidencias:** `EV-IT03-DOCUMENTOS-01_panel_lateral.png`, `EV-IT03-ALERTAS-01_alertas.png`
- **Prueba automática:** `modulos/doctor/documentos_alertas.spec.ts:12` — Falla en IT-11. Para repetirla: `npx playwright test -g "HAL-020"` (PowerShell, en `03_TESTING\pruebas`)

### HAL-024 · Peticiones repetidas al abrir Disponibilidad y Agenda

**Menor** · prioridad Baja · Confirmado · módulo Disponibilidad · detectado en IT-03

- **Qué se observó:** Cada cambio de vista vuelve a pedir Services?types=1, Users/{id}/GetServices y Staffs/User/{id}?size=99999999 (Staffs, 4 veces en la sesión).
- **Qué hacer:** Guardar en caché los catálogos durante la sesión y paginar Staffs.
- **Última reprueba:** IT-10 (01/12/2026): Persiste: Equipo médico se sigue pidiendo con size=99999999 (suite). IT-11 (01/12/2026, build index-CWtV5LlP): Persiste: Equipo médico se sigue pidiendo con size=99999999 (suite).
- **Evidencias:** `EV-IT03-RED-01_backends_y_credenciales.txt`
- **Prueba automática:** `modulos/doctor/global.spec.ts:66` — Falla en IT-11. Para repetirla: `npx playwright test -g "HAL-024"` (PowerShell, en `03_TESTING\pruebas`)

### HAL-018 · La escala horaria de la vista Semana parte en 1 y sin formato de hora

**Trivial** · prioridad Baja · Confirmado · módulo Disponibilidad · detectado en IT-03

- **Qué se observó:** Las etiquetas son 1, 2, 3… sin la hora 0 ni formato HH:MM, mientras los bloques usan 24 horas.
- **Qué hacer:** Mostrar 00:00 a 23:00.
- **Última reprueba:** IT-10 (01/12/2026): Persiste: la escala de la vista Semana sigue partiendo en 1:00, sin la hora 0 (evidencia de la suite). IT-11 (01/12/2026, build index-CWtV5LlP): Persiste: la escala de la vista Semana sigue partiendo en 1:00, sin la hora 0 (evidencia de la suite).
- **Evidencias:** `EV-IT03-DISPONIBILIDAD-02_vista_semana.png`

### HAL-022 · El panel derecho del login es un bloque azul vacío

**Trivial** · prioridad Baja · Confirmado · módulo Login · detectado en IT-03

- **Qué se observó:** La mitad derecha del login es un rectángulo azul sin imagen ni texto.
- **Qué hacer:** Agregar la imagen o el contenido previsto, o quitar el panel.
- **Última reprueba:** IT-10 (01/12/2026): Persiste: el panel derecho del login sigue siendo un bloque azul vacío (evidencia de la suite). IT-11 (01/12/2026, build index-CWtV5LlP): Persiste: el panel derecho del login sigue vacío (evidencia de la suite).
- **Evidencias:** `EV-IT03-LOGIN-01_credenciales_precargadas.png`

### HAL-028 · Disponibilidad del facilitador pide médico «para ver sus pacientes»

**Trivial** · prioridad Baja · Confirmado · módulo Disponibilidad · detectado en IT-04

- **Qué se observó:** Antes de elegir un médico, Calendario (Disponibilidad) muestra «Selecciona un médico para ver sus pacientes», el mismo texto de la Agenda, aunque esa vista muestra disponibilidad y no pacientes.
- **Qué hacer:** Usar «Selecciona un médico para ver su disponibilidad».
- **Última reprueba:** IT-10 (01/12/2026): No probado: la evidencia del facilitador ya tiene un médico elegido. IT-11 (01/12/2026, build index-CWtV5LlP): Persiste: el código publicado (calendar-CFc6AAtH.js) sigue mostrando al facilitador «Selecciona un médico para ver sus pacientes.» en Disponibilidad mientras no elige médico. El desarrollador lo informó como corregido; no se ve el cambio en el build.
- **Evidencias:** `EV-IT04-FACILITADOR-05_configuracion.png`, `EV-IT11-SEGURIDAD-01_build_codigo_encabezados.txt`

### HAL-031 · El título de la pestaña de Precios consulta no coincide con su encabezado

**Trivial** · prioridad Baja · Confirmado · módulo Configuración · detectado en IT-04

- **Qué se observó:** Desde IT-11 solo queda Precios: la pestaña dice «Precios de consulta | Medfull» y el encabezado «Precios consulta». (Antes también Tipos: «Tipos de consulta configurados | Medfull» frente a «Tipos de consulta»; corregido en IT-11.)
- **Qué hacer:** Usar el mismo nombre en menú, encabezado y título.
- **Última reprueba:** IT-10 (01/12/2026): Persiste: las pestañas de Tipos y Precios de consulta siguen sin coincidir con su encabezado (suite). IT-11 (01/12/2026, build index-CWtV5LlP): Cambio parcial: Tipos de consulta ya coincide («Tipos de consulta | Medfull» y encabezado «Tipos de consulta»). En Precios la pestaña dice «Precios de consulta | Medfull» y el encabezado sigue «Precios consulta» (suite).
- **Evidencias:** `EV-IT11-PRECIOS_CONSULTA-01_seccion.png`
- **Prueba automática:** `modulos/doctor/configuracion.spec.ts:44` — Falla en IT-11. Para repetirla: `npx playwright test -g "HAL-031"` (PowerShell, en `03_TESTING\pruebas`)

### HAL-037 · index.html conserva una meta Access-Control-Allow-Origin de localhost

**Trivial** · prioridad Baja · Confirmado · módulo Seguridad · detectado en IT-05

- **Qué se observó:** index.html incluye <meta http-equiv="Access-Control-Allow-Origin" content="http://localhost" />. No tiene efecto en el navegador (CORS lo decide el servidor), pero es un resto de configuración de desarrollo en el build publicado.
- **Qué hacer:** Quitar la meta de index.html.
- **Última reprueba:** IT-10 (01/12/2026): Persiste: index.html conserva la meta Access-Control-Allow-Origin de localhost (suite). IT-11 (01/12/2026, build index-CWtV5LlP): Persiste: index.html conserva la meta Access-Control-Allow-Origin de localhost (suite).
- **Evidencias:** `EV-IT05-SEGURIDAD-01_encabezados_http.txt`
- **Prueba automática:** `modulos/publico/seguridad.spec.ts:84` — Falla en IT-11. Para repetirla: `npx playwright test -g "HAL-037"` (PowerShell, en `03_TESTING\pruebas`)

### HAL-049 · Avisos y confirmaciones inconsistentes en Configuración

**Trivial** · prioridad Baja · Confirmado · módulo Configuración · detectado en IT-07

- **Qué se observó:** Los avisos dicen «formulario se creó/actualizó/eliminó correctamente.» (minúscula, sin artículo); Preferencias avisa «Perfil se actualizó correctamente.»; crear un grupo de Exámenes no muestra aviso; con nombre vacío solo aparece la burbuja del navegador; y eliminar un grupo usa confirm() nativo, mientras Formularios y Disponibilidad usan el diálogo propio de la app.
- **Qué hacer:** Unificar los textos («El formulario se creó correctamente.»), avisar al crear grupos y usar el mismo diálogo de confirmación en todas las eliminaciones.
- **Última reprueba:** IT-10 (01/12/2026): Persiste: avisos en minúscula, sin aviso al crear un grupo de Exámenes, burbuja del navegador con nombre vacío y confirm() nativo en Exámenes frente a diálogos propios en Formularios y Disponibilidad. IT-11 (01/12/2026, build index-CWtV5LlP): Persiste: avisos en minúscula, sin aviso al crear un grupo de Exámenes, burbuja del navegador con nombre vacío y confirm() nativo en Exámenes frente a diálogos propios en Formularios y Disponibilidad.
- **Evidencias:** `EV-IT07-ESCRITURAS-01_registro.txt`, `EV-IT09-EXAMENES-01_grupo_creado.png`

### HAL-029 · El facilitador aparece en su propia lista de médicos

**Sin severidad** · prioridad Baja · Confirmado · módulo Agenda · detectado en IT-04

- **Qué se observó:** El panel de médicos de Agenda, Disponibilidad y Chat incluye la cuenta del propio facilitador («Facilitador Clinic») junto a los médicos que representa. Los botones de la lista no indican cuál está elegido a un lector de pantalla.
- **Qué hacer:** Confirmar si el facilitador debe aparecer; marcar el médico elegido con aria-pressed o aria-current.
- **Última reprueba:** IT-10 (01/12/2026): No probado: la lista de médicos del facilitador queda tapada en la evidencia. IT-11 (01/12/2026, build index-CWtV5LlP): No probado: la lista de médicos del facilitador queda tapada en la evidencia.
- **Evidencias:** `EV-IT04-FACILITADOR-02_agenda_medico.png`
