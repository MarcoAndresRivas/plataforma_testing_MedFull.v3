# IT-18 — Revisión del 21/12: HAL-053 corregido, HAL-029 persiste

| Campo | Valor |
|---|---|
| Fecha | 2026-12-21 (hora de Chile) |
| Aplicación | https://proud-river-0dbcd9e0f.5.azurestaticapps.net |
| Versión | build `index-Dy8TqNaj` (Last-Modified 21/12/2026 15:43 GMT), nuevo respecto de `index-CZWxMnP3` |
| Cuentas | Médico y facilitador de prueba, sesiones del 21/12 |
| Alcance | Reprueba dirigida de HAL-053, HAL-042 y HAL-029 y comprobaciones de infraestructura y backend. No se corrió la suite completa |

## 1. Resumen
- **HAL-053 corregido y verificado.** La app ahora guarda el perfil con `PATCH /Users/Update/Self` (200). En Preferencias, «Sonido en notificaciones» guarda con el aviso «El perfil se actualizó correctamente» y el valor se restauró (`EV-IT18-HAL053-01_preferencias_guarda.png`).
- **HAL-042 persiste en parte.** El endpoint nuevo no cambia `CreatedAt`; `/Users/{id}` sí (200, también solo) y se restauró. La lista de rutas del front incluye `/CreatedAt`, `/UpdatedAt` y `/DeletedAt`.
- **HAL-029 persiste.** El backend entrega 2 médicos sin el facilitador, pero el front agrega la cuenta propia y la elige por defecto (`EV-IT18-HAL029-01_lista_facilitador_build_nuevo.png`). Falta revisar el código del backend.
- **HAL-035 mejora.** El sitio ya trae `nosniff`, HSTS, `X-Frame-Options` y CSP en sus 404; las APIs no.
- **Nuevo: HAL-056.** Un PATCH con una ruta inexistente responde 500 con el objeto del usuario.
- Sin cambios: HAL-011, 034, 041, 046, 047, 051 y 055.
- Sin reprobar (falta la suite completa): HAL-013, 014, 022 y 033.

## 2. Detalle
Ver `EV-IT18-SEGURIDAD-01_build_y_endpoints.txt`.

## 3. Pendiente
- Suite completa de IT-18. PowerShell, carpeta `C:\Users\ALESKADATA\OneDrive\Desktop\PROYECTOS\MEDFULL\plataforma_testing_MedFull.v3\03_TESTING\pruebas`:
```powershell
powershell -ExecutionPolicy Bypass -File .\ejecutar_pruebas.ps1 -Iteracion IT-18 -Escrituras
```
- Acceso de lectura al backend para cerrar HAL-029.
