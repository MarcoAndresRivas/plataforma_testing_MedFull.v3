# IT-17 — Revisión del 18/12: HAL-029 persiste tras el arreglo de backend

| Campo | Valor |
|---|---|
| Fecha | 2026-12-18 (hora de Chile) |
| Aplicación | https://proud-river-0dbcd9e0f.5.azurestaticapps.net |
| Versión | build `index-CZWxMnP3` (Last-Modified 15/12/2026 16:16 GMT), igual que en IT-16 |
| Modo | Solo lectura; HAL-029 con sesión de facilitador del 18/12 |
| Alcance | Parcial: código publicado y comprobaciones públicas de infraestructura y backend. Se renovaron las sesiones, pero solo se reprobó HAL-029; el resto con sesión espera la suite completa |

## 1. Resumen
- El desarrollador indicó que corrigió **HAL-029** en el backend, sin republicar el front (el build sigue siendo el del 15/12). Con una sesión de facilitador nueva (18/12) **el problema persiste**: la cuenta del facilitador sigue en su propia lista, elegida por defecto, y ningún botón se anuncia como elegido (`EV-IT17-HAL029-01_lista_facilitador_con_sesion_nueva.png`). El código del front mantiene esa lógica, así que el arreglo de backend no la cambia.
- Infraestructura y backend **sin cambios**: HAL-011, 034, 035, 041, 046, 047 y 055 persisten (`EV-IT17-SEGURIDAD-01_infraestructura_y_build.txt`).
- **Sin reprobar** por falta de sesión: HAL-013, 014, 022 (visual), 029 en pantalla, 033, 042, 051 y 053.
- Siguen **15 hallazgos activos** y ninguno crítico.

## 2. Para cerrar la iteración
1. Jordhan confirma qué cambió en el backend para HAL-029; con el front actual la lista sigue incluyendo al facilitador.
2. PowerShell, carpeta `C:\Users\ALESKADATA\OneDrive\Desktop\PROYECTOS\MEDFULL\plataforma_testing_MedFull.v3\03_TESTING\pruebas`:
```powershell
powershell -ExecutionPolicy Bypass -File .\ejecutar_pruebas.ps1 -Iteracion IT-17 -Escrituras
```

## 3. Ayuda para el desarrollador
Se agregó `04_PARA_DESARROLLO/GUIA_PARA_CORREGIR.md`: por cada hallazgo abierto, un ejemplo de corrección y el comando para comprobar sin credenciales (`npx playwright test --project=publico`).
