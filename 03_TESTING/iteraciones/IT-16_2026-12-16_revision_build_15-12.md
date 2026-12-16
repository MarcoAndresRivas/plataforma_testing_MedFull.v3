# IT-16 — Revisión del build del 15/12

| Campo | Valor |
|---|---|
| Fecha | 2026-12-16 (hora de Chile) |
| Aplicación | https://proud-river-0dbcd9e0f.5.azurestaticapps.net |
| Versión | build `index-CZWxMnP3`. Publicado el 15/12/2026: Last-Modified 15:34:37 GMT (12:34 Chile) en la primera lectura y 16:16:00 GMT (13:16) en otra, con el mismo archivo JS. Antes: `index-CXBUKIJD` (IT-15) |
| Perfiles | Doctor y Facilitador (cuentas de prueba; sesiones renovadas por el tester) y peticiones públicas |
| Modo | Lectura y escritura. 15 peticiones de escritura de la suite, todas restauradas o borradas; ninguna salió a `/medfull/v2` |
| Alcance | Revisión manual de la mañana (código, encabezados, CORS, identidad, facilitador) y **suite completa con escrituras** a las 09:15 (12:15 UTC): 73 pruebas |

## 1. Resumen

**Suite completa (con escrituras): 73 pruebas · 57 pasan, 12 fallan, 4 se omiten** (686 s). Las 12 fallas son hallazgos abiertos; no hubo errores de las pruebas. Las omitidas son HAL-010, HAL-012 (Chat), HAL-025 y CP-020 z-index.

| Hallazgo | Resultado en IT-16 |
|---|---|
| **HAL-054** La app copia la sesión a `localStorage` | **Corregido.** Solo `persistAuthState` escribe `localStorage.authState`, y solo con `remember = true`. Con el facilitador (sin recordar) la sesión queda solo en `sessionStorage` (§2) |
| **HAL-052** CSP bloquea Chat y Sentry | **Corregido.** `connect-src` ya incluye `dsalud-comm-prod` y `sentry.io`; el envío a Sentry responde 200 (§3) |
| **HAL-055 (nuevo)** El host del Chat no existe | Al desaparecer el bloqueo de la CSP, el navegador intenta llegar a `dsalud-comm-prod.azurewebsites.net` y falla con `ERR_NAME_NOT_RESOLVED` (§3) |
| **HAL-028** Disponibilidad del facilitador | **Cambió.** Ahora el facilitador entra con su propia cuenta elegida por defecto. Sigue abierto (§4) |
| **HAL-053** Preferencias no guarda | Persiste. Con el facilitador la API responde 400 (con el médico fue 403) (§5) |
| **HAL-011** Dos rutas de API | Se reformula: ambas están en producción; el equipo aclara que no hay ambiente de dev ni QA (§6) |
| Persisten sin cambios | HAL-022, 029, 033, 034, 035, 041, 042, 046, 047, 051 |
| Sin probar (falta el médico) | HAL-013 y HAL-014 (visual) |

Quedan **16 hallazgos activos** (HAL-052 y HAL-054 pasan a Verificado; HAL-055 es nuevo).

## 2. HAL-054: corregido
- Código: `persistAuthState` guarda en `localStorage` solo si `remember` es verdadero; si no, usa `sessionStorage` y borra la copia. El `watchState` anterior ya no escribe `authState`.
- Prueba manual con el facilitador (`remember = false`): después de abrir `/perfil`, `/agenda` y `/calendar`, `localStorage.authState` no existe.
- Aclaración sobre la redacción: el login **no tiene** casilla «Recordarme». El hallazgo se refería a la copia en `localStorage` aunque la sesión no se recordara; el título y los textos de la plataforma, la prueba y este informe se corrigieron.
- Con la sesión del médico, la prueba CP-038 [HAL-054] de la suite también pasa.

## 3. HAL-052 corregido y HAL-055 (nuevo)
- La CSP ahora permite `https://dsalud-comm-prod.azurewebsites.net`, `https://sentry.io` y `https://*.sentry.io`. No hay bloqueos de CSP en el Chat.
- Pero `GET https://dsalud-comm-prod.azurewebsites.net/Chat/User/{id}/Windows` falla con `net::ERR_NAME_NOT_RESOLVED` en el navegador y con `ENOTFOUND` desde Node. Los otros hosts del grupo resuelven (identity 200; ntf y files 404). Es decir, el servicio del Chat no existe con ese nombre.
- Evidencia: `EV-IT16-CHAT-01_facilitador_chat.png` (lista «No hay pacientes para mostrar»).
- HAL-012 (descartado como «limitación de QA») se mantiene así, pero la causa ahora se sigue en HAL-055.

## 4. HAL-028: qué cambió
- El build nuevo agrega `selectDefaultDoctor()`: si el usuario es facilitador y no hay médico elegido, elige `doctorOptions[0]`, que es la primera fila de la lista y resulta ser la cuenta del propio facilitador. Se guarda en `localStorage.agendaSelectedDoctors` y Agenda y Disponibilidad comparten la elección.
- Por eso el mensaje «Selecciona un médico para ver sus pacientes» ya no se ve, y el calendario del facilitador sale vacío (0 eventos).
- Lo esperado según el tester: ningún médico elegido al entrar. Si se mantiene la elección por defecto, no debería ser el propio facilitador (HAL-029).
- Evidencia: `EV-IT16-FACILITADOR-05_agenda_medico_por_defecto.png` (nombres ocultos).
- Lección de método: lo reproduje con inicio de sesión real en una ventana limpia; mis pruebas anteriores usaban una sesión inyectada sobre el build viejo, y por eso no coincidían con lo que veía el desarrollador.

## 5. HAL-053 y HAL-042
- HAL-053: `updateProfile` sigue usando `PATCH /Users/{id}/Test`. Con el facilitador responde 400 y la app muestra «No se pudo actualizar el perfil. Intenta nuevamente.»; el interruptor no cambia (`EV-IT16-PREFERENCIAS-01_facilitador_guardado.png`).
- HAL-042: `PATCH /admin/v2/api/Users/{id}` acepta `replace /CreatedAt` (200) también con la cuenta del facilitador. Se envió el mismo valor, no se cambió ningún dato. El cambio real quedó demostrado en IT-15.

## 6. HAL-011 reformulado
`medfullUrl` (`/medfull/v2/api`) y `medfullTestUrl` (`/medfull-test-cus/v2/api`) están en el mismo servidor de producción. El equipo confirma que no hay ambiente de desarrollo ni QA. El problema ya no es «mezcla de ambientes» sino que una de las dos rutas se llama «test», y `ExamTypes`, `VideoRoom` y `updateProfile` la usan.

## 7. Observaciones (no son hallazgos todavía)
- La configuración publicada trae `frontendUrl: "staging.medfull.com"` y Sentry usa `environment: "production"`.
- La app guarda en `localStorage` los estados completos de `prescriptionState` y `examState` (y `mainState`, `medicalCaresState` con solo el filtro de fecha). Pendiente: revisar con la sesión del médico qué datos incluyen.

## 8. Resultado de la suite con el médico
- **Pasan y confirman correcciones:** HAL-054 (CP-038: sin recordar la sesión no hay `localStorage.authState`), HAL-052 (CSP y consola sin bloqueos), HAL-024, HAL-043/045 (Teleconsulta crea, edita y borra en 120 s), HAL-044, HAL-049.
- **Fallan (todos ya abiertos):** HAL-011, 014, 029, 033, 034, 035, 041, 042, 046, 047, 051 y 053.
- **HAL-042 con escrituras:** el PATCH a `Users/{id}` cambió `CreatedAt` (200), también enviado solo, y se restauró; `Users/{id}/Test` responde 400.
- **HAL-053 con el médico:** `PATCH /Users/{id}/Test` responde 400 (en IT-15 era 403); aviso «No se pudo actualizar el perfil».
- **HAL-013:** el dashboard sigue mostrando «6 Total» y «0 Nuevos»; sin cambios. **HAL-014:** la tarjeta Agenda sigue diciendo «Últimas Agendadas:» con «Sin agendas próximas».
- **Ajuste pendiente de la prueba de HAL-028:** hoy pasa porque el texto «pacientes» ya no aparece; hay que agregar la comprobación de que ningún médico quede elegido cuando se decida el comportamiento.
- Escrituras: `EV-IT16-ESCRITURAS-02_suite.txt` (15 peticiones). Resultados: `EV-IT16-SUITE-01_resultados.txt`.

## 9. Cómo repetirlo
PowerShell, carpeta `C:\Users\ALESKADATA\OneDrive\Desktop\PROYECTOS\plataforma_testing_MedFull.v3\03_TESTING\pruebas`:

```powershell
npm run login
npm run login:facilitador
powershell -ExecutionPolicy Bypass -File .\ejecutar_pruebas.ps1 -Iteracion IT-16 -Escrituras
```

## 10. Reglas de método agregadas
- Antes de registrar o mantener un hallazgo, reproducirlo con inicio de sesión real en una ventana limpia y anotar en la evidencia cómo se inició la sesión.
- Si el desarrollador no coincide, comparar primero el nombre del archivo del build y los pasos exactos.
