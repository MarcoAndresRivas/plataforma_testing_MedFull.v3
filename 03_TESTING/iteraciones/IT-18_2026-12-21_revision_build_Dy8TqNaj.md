# IT-18 — Revisión del 21/12: HAL-053 corregido, HAL-029 persiste

| Campo | Valor |
|---|---|
| Fecha | 2026-12-21 (hora de Chile) |
| Aplicación | https://proud-river-0dbcd9e0f.5.azurestaticapps.net |
| Versión | build `index-Dy8TqNaj` (Last-Modified 21/12/2026 15:43 GMT), nuevo respecto de `index-CZWxMnP3` |
| Cuentas | Médico y facilitador de prueba, sesiones del 21/12 |
| Alcance | Suite completa con escrituras (73 pruebas: 58 pasan, 11 fallan, 4 se omiten) y reprueba manual dirigida de HAL-053, HAL-042 y HAL-029 |

## 1. Resumen
- **HAL-053 corregido y verificado.** La app ahora guarda el perfil con `PATCH /Users/Update/Self` (200). En Preferencias, «Sonido en notificaciones» guarda con el aviso «El perfil se actualizó correctamente» y el valor se restauró (`EV-IT18-HAL053-01_preferencias_guarda.png`).
- **HAL-042 persiste en parte.** El endpoint nuevo no cambia `CreatedAt`; `/Users/{id}` sí (200, también solo) y se restauró. La lista de rutas del front incluye `/CreatedAt`, `/UpdatedAt` y `/DeletedAt`.
- **HAL-029 persiste.** El backend entrega 2 médicos sin el facilitador, pero el front agrega la cuenta propia y la elige por defecto (`EV-IT18-HAL029-01_lista_facilitador_build_nuevo.png`). Falta revisar el código del backend.
- **HAL-035 verificado.** El sitio ya cumple (también en sus 404). La parte de las APIs pasó a **HAL-057** (prioridad baja).
- **Nuevos: HAL-056 y HAL-057 (separado de HAL-035).** HAL-056: Un PATCH con una ruta inexistente responde 500 con el objeto del usuario.
- Sin cambios: HAL-011, 034, 041, 046, 047, 051 y 055.
- Con la suite: HAL-014 y HAL-033 persisten; HAL-013 y HAL-022 son de diseño y no cambian.

## 2. Detalle
Suite: `EV-IT18-SUITE-01_resultados.txt`. Pruebas manuales: `EV-IT18-SEGURIDAD-01_build_y_endpoints.txt`.

## 3. Pendiente
- Volver a correr solo la prueba de HAL-042 (ya corregida). PowerShell, carpeta `C:\Users\ALESKADATA\OneDrive\Desktop\PROYECTOS\MEDFULL\plataforma_testing_MedFull.v3\03_TESTING\pruebas`:
```powershell
$env:QA_ESCRITURAS=1; npx playwright test --project=escrituras -g "HAL-042"
```
- Acceso de lectura al backend para cerrar HAL-029.
