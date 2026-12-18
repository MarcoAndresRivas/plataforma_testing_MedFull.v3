# IT-17 — Revisión del 18/12: el arreglo de HAL-029 no está desplegado

| Campo | Valor |
|---|---|
| Fecha | 2026-12-18 (hora de Chile) |
| Aplicación | https://proud-river-0dbcd9e0f.5.azurestaticapps.net |
| Versión | build `index-CZWxMnP3` (Last-Modified 15/12/2026 16:16 GMT), igual que en IT-16 |
| Modo | Solo lectura, sin sesión |
| Alcance | Parcial: código publicado y comprobaciones públicas de infraestructura y backend. Las sesiones del médico y del facilitador vencieron el 17/12, por eso no se probó nada con cuenta |

## 1. Resumen
- El desarrollador indicó que corrigió **HAL-029**, pero el sitio sigue en el mismo build del 15/12. En el código, la cuenta del facilitador sigue primera en su propia lista y `selectDefaultDoctor()` la elige por defecto. **El cambio no está desplegado**: hay que publicarlo y avisar para reprobar.
- Infraestructura y backend **sin cambios**: HAL-011, 034, 035, 041, 046, 047 y 055 persisten (`EV-IT17-SEGURIDAD-01_infraestructura_y_build.txt`).
- **Sin reprobar** por falta de sesión: HAL-013, 014, 022 (visual), 029 en pantalla, 033, 042, 051 y 053.
- Siguen **15 hallazgos activos** y ninguno crítico.

## 2. Para cerrar la iteración
1. Jordhan despliega el arreglo de HAL-029 (o confirma en qué ambiente está).
2. PowerShell, carpeta `C:\Users\ALESKADATA\OneDrive\Desktop\PROYECTOS\MEDFULL\plataforma_testing_MedFull.v3\03_TESTING\pruebas`:
```powershell
npm run login
npm run login:facilitador
powershell -ExecutionPolicy Bypass -File .\ejecutar_pruebas.ps1 -Iteracion IT-17 -Escrituras
```

## 3. Ayuda para el desarrollador
Se agregó `04_PARA_DESARROLLO/GUIA_PARA_CORREGIR.md`: por cada hallazgo abierto, un ejemplo de corrección y el comando para comprobar sin credenciales (`npx playwright test --project=publico`).
