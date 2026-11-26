# PWA_LOGIN — Plataforma de Testing

Panel de resultados del testing de **PWA Login Portal** (Azure Static Web Apps), con el *Informe de Testing* embebido. Es una copia de la plataforma de testing de AleskaDATA adaptada a este proyecto.

Se abre con doble clic en `Plataforma_testing_pwa_login/index.html`: no requiere instalación ni servidor.

## Estado actual

| Indicador | Valor |
|-----------|-------|
| Iteraciones | 4 (`IT-01` 18/11, `IT-02` 20/11, `IT-03` y `IT-04` 24/11/2026) |
| Ambiente | Azure Static Web Apps (QA/Prueba) · v1.0 |
| Casos de prueba | 31 (CP-001 a CP-031), perfiles Doctor y Facilitador |
| Hallazgos | 29 registrados: 18 abiertos (HAL-011, HAL-013 a HAL-015, HAL-017 a HAL-024, HAL-026 a HAL-031), 7 verificados (HAL-001, HAL-005 a HAL-009, HAL-016), 4 descartados (HAL-004; HAL-010, HAL-012 y HAL-025 aceptados por el equipo sin corregir) |
| Evidencias | Capturas por ruta en `03_TESTING/evidencias/` |

## Estructura

```text
pwa_login/
├── 00_FUENTES/                 Reuniones y documentos recibidos
├── 01_MANUAL_USUARIO/          Manual de usuario del producto (pendiente)
├── 02_BITACORA/                Avances por día (entradas/AAAA/MM/AAAA-MM-DD.md)
├── 03_TESTING/                 Datos, evidencias e iteraciones de testing
│   ├── datos/                  CSV de casos, ejecución, hallazgos, iteraciones (fuente única)
│   ├── evidencias/             Capturas PNG, logs de consola, traces HTTP
│   ├── iteraciones/            IT-01, IT-02… (informes trazables)
│   ├── pruebas/                Suite automática de Playwright, un archivo por módulo (ver pruebas/LEEME.md)
│   └── modulos_py_obsoleto/    Scripts antiguos de Python (no abrían el navegador; solo referencia)
└── plataforma-testing-pwa_login/ Panel de testing (index.html, manual.html, registrador.html, css/, js/, evidencias/, herramientas/)
    ├── datos/                  CSV fuente única (iteraciones.csv, hallazgos.csv, casos.csv, ejecucion.csv)
    └── js/datos.js             Datos generados para el panel
└── README.md
```

## Actualizar

1. Editar los CSV de `03_TESTING/datos/` (ver `datos/LEEME.md`).
2. Ejecutar la suite automática (PowerShell, en `03_TESTING\pruebas`):

```powershell
npm run instalar        # una vez
npm run login           # guarda la sesión del médico (24 h); ingresas tú
npm test                # todas las pruebas
npx playwright test modulos/login.spec.ts   # un módulo
$env:ITERACION="IT-04"; npm test           # además guarda evidencias EV-IT04-…
```

3. Regenerar el panel: `python plataforma-testing-pwa_login/herramientas/actualizar_panel.py`.

## Iteraciones

| ID | Fecha | Alcance | Informe |
|----|-------|---------|---------|
| IT-01 | 18/11/2026 | Recorrido de rutas: login, dashboard, perfil, preferencias, equipo médico, ingresos, calendario, tipos de consulta, precios consulta, formularios, cerrar sesión (ambos perfiles: Facilitador y Doctor) | `03_TESTING/iteraciones/IT-01_2026-11-18_recorrido_rutas_pwa.md` |

## Datos sensibles

Nunca registrar credenciales, RUT, nombres, correos ni teléfonos de personas reales (Ley 21.719). Las credenciales de prueba se mantienen fuera del repositorio.
