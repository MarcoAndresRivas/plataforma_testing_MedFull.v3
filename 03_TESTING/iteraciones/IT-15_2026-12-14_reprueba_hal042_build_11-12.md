# IT-15 — Reprueba de HAL-042 sobre el build del 11/12

| Campo | Valor |
|---|---|
| Fecha | 2026-12-14, 10:10 a 10:20 (hora de Chile) |
| Aplicación | https://proud-river-0dbcd9e0f.5.azurestaticapps.net (Azure Static Web Apps, QA) |
| Versión | build `index-CXBUKIJD`, publicado el 11/12/2026 a las 18:21 (Last-Modified 21:21:26 GMT). Antes: `index-DuSB7kMj` del 10/12 |
| Perfil | Doctor (cuenta de prueba; sesión abierta por el tester en el navegador de pruebas) |
| Modo | Lectura y escritura. Escrituras solo a `/admin/v2/api/Users`, restauradas en la misma prueba. Ninguna salió a `/medfull/v2` (producción) |
| Alcance | Solo HAL-042 y lo que apareció al probarlo. **No es una reprueba completa:** no se corrió la suite (las sesiones guardadas en `.auth` habían vencido) y los otros 49 hallazgos no se repitieron sobre este build |
| Herramientas | Playwright MCP (peticiones directas con la sesión del médico y la interfaz de Preferencias) y lectura del código publicado |

## 1. Resumen

El desarrollador informó **HAL-042 como solucionado**. Con el build más reciente (11/12, 18:21):

| Hallazgo | Informado | Resultado en IT-15 |
|---|---|---|
| HAL-042 La API acepta cambiar `CreatedAt` | Solucionado | **Persiste.** `PATCH /admin/v2/api/Users/{id}` respondió 200 y `CreatedAt` quedó en 1999-12-31 (se restauró y se verificó el valor original) |
| **HAL-053 (nuevo)** Preferencias ya no guarda | — | **Regresión.** La app ahora guarda el perfil en `PATCH /Users/{id}/Test`, que responde **403** a todo |

Con el hallazgo nuevo quedan **17 hallazgos activos** (antes 16). Ninguno es Bloqueante ni Crítico.

## 2. HAL-042: la API sigue aceptando `CreatedAt`

La prueba usa la misma carga que la prueba `[HAL-042]` de la suite: `[replace /IsNotificationSoundActive (mismo valor), replace /CreatedAt 2000-01-01]`.

| Endpoint | Carga | Estado | Resultado |
|---|---|---|---|
| `PATCH /Users/{id}` | campo permitido + `/CreatedAt` | **200** | `CreatedAt` cambió a 1999-12-31; se restauró (200) y se verificó el valor original (2020-04-21) |
| `PATCH /Users/{id}/Test` | solo un campo permitido (mismo valor) | 403 | Sin cambios |
| `PATCH /Users/{id}/Test` | campo permitido + `/CreatedAt` | 403 | `CreatedAt` sin cambios |
| `PATCH /Users/{id}/Test` | solo `/CreatedAt` | 403 | `CreatedAt` sin cambios |

- **El endpoint anterior sigue abierto**, y es el que cualquier cliente puede llamar con su propio token. Si la corrección estaba en la API, no está en `/Users/{id}`.
- **El endpoint nuevo no permite concluir nada:** responde 403 incluso a un cambio inofensivo, así que no se sabe si rechaza `/CreatedAt` o si rechaza todo.
- El filtro del cliente (`updateProfile`) sigue incluyendo `/CreatedAt`, `/UpdatedAt` y `/DeletedAt` junto con los campos editables. Ese filtro solo limita lo que envía la app; la protección debe estar en la API.

Detalle en `EV-IT15-ESCRITURAS-01_registro.txt` y `EV-IT15-SEGURIDAD-01_build_y_endpoint.txt`.

## 3. HAL-053 (nuevo): Preferencias ya no guarda

- **Qué pasa:** en Configuración > Preferencias, al tocar «Sonido en notificaciones» aparece «No se pudo actualizar el perfil. Intenta nuevamente.» y el interruptor queda como estaba. Se repitió 3 veces con el mismo resultado.
- **Por qué:** el build del 11/12 cambió `updateProfile`: antes enviaba el cambio a `PATCH /Users/{id}` (así lo guardó Preferencias en IT-07, con 200 y el aviso «Perfil se actualizó correctamente.»); ahora lo envía a `PATCH /Users/{id}/Test`, y ese endpoint responde 403 con cuerpo vacío. La misma sesión lee al usuario sin problema (`GET /Users/{id}`: 200).
- **Alcance:** se comprobó en Preferencias. `updateProfile` es la misma función que usa Información personal (nombre, foto, firma, código de ficha, zona horaria), por lo que probablemente tampoco guarda; no se probó para no escribir datos personales.
- **No se probó** con la cuenta del facilitador (no hay sesión guardada vigente).
- **Severidad Alta, prioridad Alta:** el médico no puede cambiar ninguna preferencia ni, probablemente, su perfil. Es una regresión de este build.
- El nombre «Test» del endpoint sugiere una ruta de pruebas; conviene confirmar con el desarrollador si fue un cambio intencional, un endpoint a medio publicar o una URL equivocada.

Evidencia: `EV-IT15-REVISION_HAL053-01_preferencias_no_guarda.png`.

## 4. Pruebas automáticas

- **Ajustada:** `[HAL-042]` ahora prueba los dos endpoints (`/Users/{id}` y `/Users/{id}/Test`) y restaura `CreatedAt` si alguno lo cambia. Falla mientras cualquiera lo acepte.
- **Nueva:** `[HAL-053] Preferencias guarda un cambio y lo revierte` (proyecto `escrituras`): toca el interruptor de sonido, exige que el PATCH del perfil responda 2xx y que no aparezca el aviso de error, y deja el interruptor como estaba.
- El proyecto `escrituras` pasa de 5 a 6 pruebas y el cierre completo de 71 a **72**. Las dos pruebas se compilaron y se listan bien, pero **todavía no se corrieron en la suite**: hay que guardar la sesión del médico (`npm run login`) y correr la corrida corta.

## 5. Qué no se revisó

La suite, los encabezados, la CSP, Sentry y los otros 49 hallazgos no se repitieron sobre el build del 11/12. Su último estado confiable es IT-14 (build del 10/12). Una reprueba completa necesita las dos sesiones nuevas (`npm run login` y `npm run login:facilitador`).

## 6. Para el desarrollador

1. **HAL-053 (urgente, es una regresión):** `PATCH /Users/{id}/Test` responde 403 al médico y Preferencias no guarda. Volver al endpoint anterior o habilitar el nuevo para el rol del médico, y probar «cambiar sonido y revertir» antes de publicar.
2. **HAL-042 (la corrección debe estar en la API):** `PATCH /Users/{id}` sigue aceptando `/CreatedAt`. Rechazar completo un patch con `/CreatedAt`, `/UpdatedAt`, `/DeletedAt` y cualquier ruta de auditoría, identidad, roles o membresías, en el endpoint que realmente use la app. Si `/Test` es el definitivo, cerrar también el antiguo.
3. Aclarar qué es `/Users/{id}/Test` y si es el endpoint definitivo del perfil. (Corrección de IT-16: `medfullTestUrl` no es un hallazgo nuevo; es el backend de pruebas `medfull-test-cus` que ya cubre HAL-011, así que no hace falta preguntar por él.)

## 7. Cómo repetirlo

En **PowerShell**, en la carpeta `C:\Users\ALESKADATA\OneDrive\Desktop\PROYECTOS\plataforma_testing_MedFull.v3\03_TESTING\pruebas`:

```powershell
npm run login    # inicia sesión tú con la cuenta del médico (borra lo que venga relleno)
powershell -ExecutionPolicy Bypass -File .\ejecutar_pruebas.ps1 -Iteracion IT-15 -Escrituras -Solo "HAL-042|HAL-053"
```
