# IT-19 — Verificación de HAL-055 (URL del chat) en el build nuevo

| Campo | Valor |
|---|---|
| Fecha | 2026-12-22 (hora de Chile) |
| Aplicación | https://proud-river-0dbcd9e0f.5.azurestaticapps.net |
| Versión | build `index-f4MFZ1ug` (Last-Modified 21/12/2026 22:16 GMT) |
| Modo | Solo lectura, sin sesión (la del médico venció a las 15:53 UTC) |
| Alcance | Verificación dirigida de HAL-055 pedida tras el reporte de Jordhan |

## Resultado
- **HAL-055 verificado.** El `communicationUrl` dejó de apuntar a `dsalud-comm-prod.azurewebsites.net` (NXDOMAIN) y ahora usa `dsaludprod.azure-api.net/communication/v2/api`, que resuelve (20.232.81.80). Era un error de URL del pipeline, corregido (`EV-IT19-HAL055-01_url_chat_corregida.txt`).
- **Salvedad:** no se reprobó end-to-end que las conversaciones carguen, porque la sesión venció. La disponibilidad del chat en QA es HAL-012, aceptado por el equipo.

## Pendiente
- Hay un **build nuevo** (`index-f4MFZ1ug`), posterior al de IT-18. Conviene una reprueba completa por si trae más cambios. Requiere renovar sesiones (PowerShell, carpeta `...\03_TESTING\pruebas`):
```powershell
npm run login
npm run login:facilitador
powershell -ExecutionPolicy Bypass -File .\ejecutar_pruebas.ps1 -Iteracion IT-19 -Escrituras
```
