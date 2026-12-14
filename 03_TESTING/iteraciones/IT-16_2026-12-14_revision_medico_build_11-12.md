# IT-16 — Revisión completa del médico sobre el build del 11/12

| Campo | Valor |
|---|---|
| Fecha | 2026-12-14, 10:34 a 10:56 (hora de Chile) |
| Aplicación | https://proud-river-0dbcd9e0f.5.azurestaticapps.net (Azure Static Web Apps, QA) |
| Versión | build `index-CXBUKIJD`, publicado el 11/12/2026 a las 18:21 (Last-Modified 21:21:26 GMT); es el mismo de IT-15 |
| Perfil | Doctor (cuenta de prueba; sesión abierta por el tester en el navegador de pruebas) |
| Modo | Lectura, más 7 escrituras de HAL-042 a `/admin/v2/api/Users`, restauradas y verificadas. Ninguna salió a `/medfull/v2` (producción) |
| Alcance | Todo lo que alcanza la sesión del médico: recorrido de 18 rutas, encabezados HTTP, código publicado, almacenamiento de la sesión y segunda reprueba de HAL-042. **No se corrió la suite** y **no se revisó** la cuenta del facilitador, CORS ni el servidor de identidad (ver §6) |
| Herramientas | Playwright MCP (navegación y peticiones con la sesión del médico) y lectura del código publicado |

## 1. Resumen

El desarrollador informó **HAL-042 como solucionado**. Con el build más reciente sigue igual, y la revisión completa encontró un hallazgo nuevo y una corrección:

| Hallazgo | Resultado en IT-16 |
|---|---|
| **HAL-042** La API acepta cambiar `CreatedAt` | **Persiste.** `PATCH /Users/{id}` acepta `/CreatedAt` incluso enviado solo, sin ningún campo permitido (200). `/Users/{id}/Test` sigue respondiendo 403 a todo |
| **HAL-054 (nuevo)** Sin «Recordarme», la app copia la sesión completa a `localStorage` | Seguridad, severidad Normal, prioridad Alta (§3) |
| **HAL-024** Peticiones repetidas / `size=99999999` | **Corregido** en este build (revisado a mano; falta confirmarlo con la suite) (§4) |

Quedan **17 hallazgos activos** (16 de IT-15, menos HAL-024, más HAL-054). Ninguno es Bloqueante ni Crítico.

## 2. HAL-042: sigue abierto (segunda reprueba)

| Endpoint | Carga | Estado | Resultado |
|---|---|---|---|
| `PATCH /Users/{id}` | campo permitido + `/CreatedAt` | **200** | `CreatedAt` cambió a 1999-12-31; restaurado y verificado |
| `PATCH /Users/{id}` | solo `/CreatedAt` | **200** | `CreatedAt` cambió a 1999-12-31; restaurado y verificado |
| `PATCH /Users/{id}/Test` | campo permitido, campo permitido + `/CreatedAt`, solo `/CreatedAt` | 403 | Sin cambios (las tres) |

- Que la carga con **solo `/CreatedAt`** también pase descarta una corrección del tipo «exigir al menos un campo permitido»: la API no mira la ruta.
- `/Users/{id}/Test` responde 403 incluso a un cambio inofensivo, así que ahí no se puede saber si se rechaza `/CreatedAt` (HAL-053).
- **Qué debe cambiar en la API:** una lista blanca (o un objeto de transferencia con solo los campos editables) que rechace completo el patch si trae cualquier otra ruta o una operación distinta de `replace`. Como defensa adicional, dejar los campos de auditoría como no actualizables en el acceso a datos, y mantener un solo endpoint para guardar el perfil (si `/Test` es el definitivo, cerrar el antiguo).

Detalle: `EV-IT16-ESCRITURAS-01_registro.txt` y `EV-IT16-SEGURIDAD-01_build_y_sesion.txt` §5.

## 3. HAL-054 (nuevo): la sesión se copia a `localStorage` aunque no se marque «Recordarme»

- **Qué pasa:** con la sesión del médico abierta con `remember = false`, `localStorage.authState` existe junto a `sessionStorage.authState`, con el mismo `accessToken`, el mismo `refreshToken` y los datos personales (IC, fecha de nacimiento, correo, contactos).
- **Cómo se reprodujo:** se borró `localStorage.authState`; al recargar `/dashboard` y `/agenda` no volvió, pero **al abrir `/perfil` reapareció en 1,5 s**.
- **Por qué:** en el código (`watchState`), una suscripción al estado de autenticación escribe `localStorage.setItem("authState", …)` en cada cambio sin mirar `remember`. `persistAuthState` sí distingue (recordar → `localStorage`; si no → `sessionStorage` y borra el otro), pero la suscripción lo deshace.
- **Impacto:** la sesión sobrevive al cierre de la pestaña y del navegador, y queda al alcance de cualquier script o de la siguiente persona que use el equipo. Extiende HAL-033.
- **No se sabe** si ya pasaba antes de este build (IT-05 solo inspeccionó `sessionStorage`) ni si cerrar sesión borra `localStorage` (cerraría la sesión de prueba).
- **Corrección:** guardar siempre con `persistAuthState` y no escribir `localStorage` directamente; comprobar que cerrar sesión borra ambos almacenes.

## 4. HAL-024: corregido en este build

Recorrido Dashboard → Disponibilidad → Agenda → Disponibilidad → Agenda → Recetas predeterminadas:

- `Services`, `GetServices` y `Staffs/User`: **una vez cada uno**.
- Equipo médico: `Staffs/User/{id}?page=1&size=200` (antes `size=99999999`).
- Recetas predeterminadas: `PrescriptionGroups?page=1&size=10` (antes `size=99999999`).
- **Falta confirmarlo con la suite** (`[HAL-024]` «sin size=99999999» y «catálogos una sola vez»). En IT-13 una de esas pruebas pasó en falso por tiempo, por eso el hallazgo queda como «Verificado» solo con esta revisión manual y se reabre si fallan.

## 5. Lo que sigue igual

- **Sin cambios (siguen abiertos):** HAL-011 (el dashboard pide MedicalCares a producción; `/formularios/*` usa el backend de prueba), HAL-013 («6 Total · 0 Nuevos»), HAL-014 («Últimas Agendadas» con el estetoscopio encima), HAL-033, HAL-035 (404 sin `nosniff`), HAL-041 (`identityClientSecret` con valor; no copiado), HAL-051 (Sentry con `environment "production"`, Replay al 10 % y métricas de ejemplo), HAL-052 (bloqueos de la CSP) y HAL-053.
- **Siguen corregidos:** HAL-031 (títulos de las 18 rutas), HAL-032 (CSP y `X-Frame-Options: DENY`), HAL-037 y HAL-040.
- **Aceptados sin cambios:** HAL-012 (Chat sin servicio) y HAL-025 (`/documentos`, `/alertas`).
- **Aclaración sobre IT-15:** `medfullTestUrl` en la configuración publicada **no es un hallazgo nuevo**; es el backend de pruebas (`medfull-test-cus`) que ya cubre HAL-011. De `/Users/{id}/Test` sigue sin explicarse solo la ruta.
- Captura: `EV-IT16-DASHBOARD-01_tarjetas_chat_sin_servicio.png` (HAL-013, HAL-014 y el Chat sin servicio; sin datos personales).

## 6. Qué no se revisó

- **La suite automática.** Las sesiones guardadas en `.auth` vencieron y el equipo donde corre el shell no llega al sitio. Hay que guardar las sesiones con `npm run login` y `npm run login:facilitador`.
- **Cuenta del facilitador** (HAL-004, HAL-010, HAL-026 a HAL-030), **CORS de la API** (HAL-034) y **servidor de identidad** (HAL-046, HAL-047).
- **Escrituras de Configuración** (CP-043 a CP-048): `[HAL-053]` y el resto del proyecto `escrituras`.

## 7. Pruebas automáticas

- **Nueva:** `CP-038 [HAL-054] Sin «Recordarme», la sesión no se copia a localStorage` (`modulos/doctor/sesion.spec.ts`). Inyecta la sesión solo en `sessionStorage`, abre `/perfil` y exige que `localStorage.authState` no exista (se omite si la sesión se guardó con «Recordarme»).
- **Ampliada:** `[HAL-042]` ahora envía dos cargas a cada endpoint (campo permitido + `/CreatedAt` y solo `/CreatedAt`) y restaura por cualquiera de los dos si algo cambia.
- La apertura pasa de 66 a **67** pruebas y el cierre de 72 a **73**. Compilan y se listan bien; **todavía no se corrieron**.

## 8. Para el desarrollador

1. **HAL-053 (urgente, regresión):** `PATCH /Users/{id}/Test` responde 403 al médico y Preferencias no guarda.
2. **HAL-042:** rechazar en la API cualquier ruta fuera de la lista blanca, también cuando es la única del patch.
3. **HAL-054:** dejar de escribir `localStorage.authState` en `watchState`; usar solo `persistAuthState`.
4. **HAL-024** parece corregido: confirmar que no se revierte.

## 9. Cómo repetirlo

En **PowerShell**, en la carpeta `C:\Users\ALESKADATA\OneDrive\Desktop\PROYECTOS\plataforma_testing_MedFull.v3\03_TESTING\pruebas`:

```powershell
npm run login               # inicia sesión tú con la cuenta del médico, sin marcar «Recordarme»
npm run login:facilitador   # inicia sesión tú con la cuenta del facilitador (borra lo que venga relleno)
powershell -ExecutionPolicy Bypass -File .\ejecutar_pruebas.ps1 -Iteracion IT-16
powershell -ExecutionPolicy Bypass -File .\ejecutar_pruebas.ps1 -Iteracion IT-16 -Escrituras
```
