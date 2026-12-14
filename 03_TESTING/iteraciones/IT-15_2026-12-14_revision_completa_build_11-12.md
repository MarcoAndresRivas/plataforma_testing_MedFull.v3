# IT-15 — Revisión completa sobre el build del 11/12

| Campo | Valor |
|---|---|
| Fecha | 2026-12-14, 10:10 a 11:31 (hora de Chile) |
| Aplicación | https://proud-river-0dbcd9e0f.5.azurestaticapps.net (Azure Static Web Apps, QA) |
| Versión | build `index-CXBUKIJD`, publicado el 11/12/2026 a las 18:21 (Last-Modified 21:21:26 GMT). Antes: `index-DuSB7kMj` del 10/12 (IT-14) |
| Perfiles | Doctor y Facilitador (cuentas de prueba; sesiones ingresadas por el tester) |
| Modo | Lectura y escritura. Escrituras solo a `/admin/v2/api/Users`, `/admin/v2/api/Availabilities` y `/medfull-test-cus/v2`, restauradas o borradas. Ninguna salió a `/medfull/v2` (producción) |
| Alcance | Nació de una consulta puntual por HAL-042 (informado como solucionado) y creció a una reprueba completa: PATCH directo a la API (dos veces), revisión manual del médico (18 rutas, encabezados, código publicado, sesión del navegador) la suite automática completa con escrituras (73 pruebas) y una corrida corta de confirmación (4 pruebas) |
| Herramientas | Playwright MCP (peticiones con la sesión del médico), lectura del código publicado y suite Playwright Test ejecutada por el tester |

## 1. Resumen

El desarrollador informó **HAL-042 como solucionado**. Con el build más reciente **sigue igual**, y la reprueba completa encontró dos hallazgos nuevos y una corrección:

| Hallazgo | Resultado en IT-15 |
|---|---|
| **HAL-042** La API acepta cambiar `CreatedAt` | **Persiste.** `PATCH /Users/{id}` acepta `/CreatedAt`, también enviado solo (200). `/Users/{id}/Test` responde 403 a todo (§2) |
| **HAL-053 (nuevo)** Preferencias ya no guarda | **Regresión de este build.** La app guarda el perfil en `/Users/{id}/Test` y la API responde 403 (§3) |
| **HAL-054 (nuevo)** Sin «Recordarme», la app copia la sesión a `localStorage` | Seguridad, severidad Normal, prioridad Alta (§4) |
| **HAL-024** Peticiones repetidas / `size=99999999` | **Corregido** en este build; las dos pruebas pasan (§5) |

**Suite completa (con escrituras): 73 pruebas · 52 pasan, 17 fallan, 4 omitidas** (793 s). 15 fallas son hallazgos abiertos; 2 son errores de las propias pruebas (§6). Quedan **17 hallazgos activos** (16 de IT-14, más HAL-053 y HAL-054, menos HAL-024). Ninguno es Bloqueante ni Crítico.

## 2. HAL-042: sigue abierto

| Endpoint | Carga | Estado | Resultado |
|---|---|---|---|
| `PATCH /Users/{id}` | campo permitido + `/CreatedAt` | **200** | `CreatedAt` cambió a 1999-12-31; restaurado y verificado |
| `PATCH /Users/{id}` | solo `/CreatedAt` | **200** | `CreatedAt` cambió a 1999-12-31; restaurado y verificado |
| `PATCH /Users/{id}/Test` | las tres cargas (permitido, permitido + `/CreatedAt`, solo `/CreatedAt`) | 403 | Sin cambios |

- Se probó tres veces (10:15, 10:34 y la suite) con el mismo resultado. Que pase **solo `/CreatedAt`** descarta una corrección del tipo «exigir al menos un campo permitido»: la API no mira la ruta.
- `/Users/{id}/Test` responde 403 incluso a un cambio inofensivo, así que ahí no se puede saber si se rechaza `/CreatedAt` (HAL-053).
- **Qué debe cambiar en la API**, de más a menos recomendable: (1) lista blanca (o un objeto con solo los campos editables) que rechace completo el patch si trae cualquier otra ruta o una operación distinta de `replace`; (2) además, campos de auditoría no actualizables en el acceso a datos; (3) como parche, una política de la puerta de entrada (API Management). Un único endpoint para guardar el perfil: si `/Test` es el definitivo, cerrar el antiguo.
- El filtro del cliente (`updateProfile`) sigue incluyendo `/CreatedAt`, `/UpdatedAt` y `/DeletedAt`; solo limita lo que envía la app, la protección debe estar en la API.

Detalle: `EV-IT15-ESCRITURAS-01_registro.txt`, `EV-IT15-ESCRITURAS-03_segunda_reprueba.txt`, `EV-IT15-ESCRITURAS-02_suite.txt` y `EV-IT15-SEGURIDAD-01_build_y_endpoint.txt`.

## 3. HAL-053 (nuevo): Preferencias ya no guarda

- **Qué pasa:** en Configuración > Preferencias, al tocar «Sonido en notificaciones» aparece «No se pudo actualizar el perfil. Intenta nuevamente.» y el interruptor queda como estaba. La prueba `[HAL-053]` de la suite falla igual.
- **Por qué:** el build del 11/12 cambió `updateProfile`: antes enviaba el cambio a `PATCH /Users/{id}` (así lo guardó Preferencias en IT-07, con 200); ahora lo envía a `PATCH /Users/{id}/Test`, que responde 403 con cuerpo vacío. La misma sesión lee al usuario sin problema (GET 200).
- **Alcance:** `updateProfile` es también la función de Información personal (nombre, foto, firma, código de ficha, zona horaria), por lo que probablemente tampoco guarda; no se probó para no escribir datos personales. Con la cuenta del facilitador no se probó.
- **Severidad Alta, prioridad Alta:** el médico no puede cambiar ninguna preferencia ni, probablemente, su perfil.
- `medfullTestUrl` en la configuración publicada **no es un hallazgo nuevo**: es el backend de pruebas (`medfull-test-cus`) que ya cubre HAL-011. Solo falta explicar `/Users/{id}/Test`.

## 4. HAL-054 (nuevo): la sesión se copia a `localStorage` aunque no se marque «Recordarme»

- **Qué pasa:** con la sesión del médico abierta con `remember = false`, `localStorage.authState` existe junto a `sessionStorage.authState`, con el mismo `accessToken`, el mismo `refreshToken` y los datos personales (IC, fecha de nacimiento, correo, contactos).
- **Cómo se reprodujo:** se borró `localStorage.authState`; al recargar `/dashboard` y `/agenda` no volvió, pero **al abrir `/perfil` reapareció en 1,5 s**.
- **Por qué:** en el código (`watchState`), una suscripción al estado de autenticación escribe `localStorage.setItem("authState", …)` en cada cambio sin mirar `remember`. `persistAuthState` sí distingue (recordar → `localStorage`; si no → `sessionStorage` y borra el otro), pero la suscripción lo deshace.
- **Impacto:** la sesión sobrevive al cierre de la pestaña y del navegador y queda al alcance de cualquier script o de la siguiente persona que use el equipo. Extiende HAL-033.
- **No se sabe** si ya pasaba antes de este build (IT-05 solo inspeccionó `sessionStorage`) ni si cerrar sesión borra `localStorage` (cerraría la sesión de prueba).
- **Corrección:** guardar siempre con `persistAuthState`, sin escribir `localStorage` directamente, y comprobar que cerrar sesión borra ambos almacenes.

## 5. HAL-024: corregido

Recorrido Dashboard → Disponibilidad → Agenda → Disponibilidad → Agenda → Recetas predeterminadas: `Services`, `GetServices` y `Staffs/User`, una vez cada uno; Equipo médico con `size=200` y `PrescriptionGroups` con `size=10`, sin ninguna petición `size=99999999`. Las dos pruebas `[HAL-024]` de la suite pasan.

## 6. Suite automática y dos errores de las pruebas

- **Fallan por hallazgos abiertos (15):** HAL-041, 046, 047, 051, 035, 034 y 052 (×2) en público; HAL-014, CP-027 [HAL-011], CP-038 [HAL-033] en médico; HAL-028 y HAL-029 en facilitador; HAL-042 y HAL-053 en escrituras.
- **Omitidas por riesgo aceptado (4):** HAL-010, HAL-012, HAL-025 y CP-020 en el proyecto médico (su parte con escrituras corre en otro proyecto).
- **Error de la prueba nueva `CP-038 [HAL-054]`:** esperaba el encabezado «Perfil» y `/perfil` dice «Información personal». Corregido; **en la corrida corta (11:47) ya detecta el hallazgo y falla por lo correcto** (`localStorage.authState` existe sin «Recordarme»).
- **La prueba `[HAL-043] [HAL-045] CP-020` agotó los 45 s:** creó la Teleconsulta (POST 200), la editó en la vista Semana y comprobó que un término anterior al inicio avisa, pero se cortó antes del guardado válido y **dejó el bloque 22:00 - 22:45 del 16/12 sin borrar**. Se borró a mano (verificado). Con su tiempo subido a 120 s, **la corrida corta pasa completa** (POST, PATCH y DELETE 200), y «Estado limpio» ahora también busca bloques de las 22:00. HAL-043 y HAL-045 siguen corregidos.
- Detalle: `EV-IT15-SUITE-01_resultados.txt`.

## 7. Lo que sigue igual

- **Siguen abiertos:** HAL-011 (el dashboard pide MedicalCares a producción), HAL-013 («6 Total · 0 Nuevos»), HAL-014 («Últimas Agendadas» con el estetoscopio encima), HAL-022, HAL-028, HAL-029, HAL-033, HAL-034, HAL-035 (404 sin `nosniff`), HAL-041 (`identityClientSecret` con valor; no copiado), HAL-046, HAL-047, HAL-051 (Sentry con `environment "production"`, Replay al 10 % y métricas de ejemplo) y HAL-052 (CSP sin `dsalud-comm-prod`).
- **Siguen corregidos:** HAL-001, 005 a 009, 015 a 021, 023, 026, 027, 030 a 032, 036 a 040, 043 a 045, 049 y 050.
- **Aceptados o descartados sin cambios:** HAL-004, 010, 012, 025 y 048.

## 8. Para el desarrollador

1. **HAL-053 (urgente, regresión):** `PATCH /Users/{id}/Test` responde 403 al médico y Preferencias no guarda.
2. **HAL-042:** rechazar en la API cualquier ruta fuera de la lista blanca, también cuando es la única del patch (§2).
3. **HAL-054:** dejar de escribir `localStorage.authState` en `watchState`; usar solo `persistAuthState`.
4. **HAL-024** quedó corregido: confirmar que no se revierte.

## 9. Cómo repetirlo

En **PowerShell**, en la carpeta `C:\Users\ALESKADATA\OneDrive\Desktop\PROYECTOS\plataforma_testing_MedFull.v3\03_TESTING\pruebas`:

```powershell
# repetir la corrida corta de confirmación (sesión del médico guardada con npm run login, sin «Recordarme»)
powershell -ExecutionPolicy Bypass -File .\ejecutar_pruebas.ps1 -Iteracion IT-15 -Escrituras -Solo "HAL-054|HAL-043|HAL-053|HAL-042"
```
