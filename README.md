# plataforma_testing_MedFull.v2 — Plataforma de Testing

Panel de resultados del testing de **PWA Login Portal** (Azure Static Web Apps), con el *Informe de Testing* embebido. El proyecto se llamaba **PWA_LOGIN** (repositorio `plataforma-testing-pwa_login`) hasta el 27/11/2026; GitHub redirige el nombre antiguo. Es una copia de la plataforma de testing de AleskaDATA adaptada a este proyecto.

Se abre con doble clic, sin instalación ni servidor:

- **Panel v3** (recomendado): `plataforma_testing_MedFull.v3/index.html`. Abre en Hallazgos, con las alertas que requieren atención arriba. Ver `plataforma_testing_MedFull.v3/LEEME.md`.
- **Panel v2** (anterior, se mantiene igual): `plataforma_testing_MedFull.v2/index.html`.

Los dos leen los mismos CSV de `03_TESTING/datos/`.

## Estado actual

| Indicador | Valor |
|-----------|-------|
| Iteraciones | 8 (`IT-01` 18/11, `IT-02` 20/11, `IT-03` y `IT-04` 24/11, `IT-05` a `IT-07` 27/11, `IT-08` 30/11/2026) |
| Ambiente | Azure Static Web Apps (QA) · build `index-C8kCgWpM` · backends de `dsaludprod` |
| Casos de prueba | 50 (CP-001 a CP-050), perfiles Doctor, Facilitador y sin sesión; desde IT-07 también casos con escritura (tipo E) |
| Hallazgos | 47 registrados: 30 abiertos (sin críticos: HAL-041 bajó a Normal en IT-08 por decisión del responsable del testing, impacto por confirmar), 12 verificados y 5 descartados (HAL-004; HAL-048, mal registrado en IT-07; HAL-010, HAL-012 y HAL-025 aceptados por el equipo sin corregir) |
| Controles de seguridad | 21 de la [Guía de seguridad](docs/GUIA_SEGURIDAD_DESARROLLO.md): 2 verificados, 9 con hallazgo y 10 pendientes de verificación (`03_TESTING/datos/controles.csv`, sección 10 del Informe Final) |
| Suite automática | 57 pruebas de Playwright (`03_TESTING/pruebas`) |
| Evidencias | Capturas y registros en `03_TESTING/evidencias/` |

## Estructura

```text
plataforma_testing_MedFull.v2/
├── 00_FUENTES/                 Reuniones y documentos recibidos
├── 01_MANUAL_USUARIO/          Manual de usuario del producto (pendiente)
├── 02_BITACORA/                Avances por día (entradas/AAAA/MM/AAAA-MM-DD.md)
├── .githooks/pre-commit        Revisa secretos y datos personales antes de cada commit
├── docs/                       Guía de seguridad para desarrollo y revisión (base de los controles SEG-*)
├── SECURITY.md                 Qué se puede y qué no se puede subir al repositorio
├── 03_TESTING/                 Datos, evidencias e iteraciones de testing
│   ├── datos/                  CSV de casos, ejecución, hallazgos, iteraciones y controles de seguridad (fuente única)
│   ├── evidencias/             Capturas PNG, logs de consola, traces HTTP
│   ├── iteraciones/            IT-01, IT-02… (informes trazables)
│   ├── pruebas/                Suite automática de Playwright, un archivo por módulo (ver pruebas/LEEME.md)
│   └── modulos_py_obsoleto/    Scripts antiguos de Python (no abrían el navegador; solo referencia)
├── plataforma_testing_MedFull.v3/ Panel v3: portada en Hallazgos, alertas y reglas de verificación (mismas carpetas que la v2)
└── plataforma_testing_MedFull.v2/ Panel v2 (index.html, manual.html, registrador.html, css/, js/, evidencias/, herramientas/)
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
$env:ITERACION="IT-06"; npm test           # además guarda evidencias EV-IT06-…
```

3. Regenerar los paneles (PowerShell, en la carpeta raíz `plataforma_testing_MedFull.v2`): `python plataforma_testing_MedFull.v3/herramientas/actualizar_panel.py` y, si se sigue usando la v2, `python plataforma_testing_MedFull.v2/herramientas/actualizar_panel.py`. La v3 rechaza hallazgos graves o de seguridad sin verificación, fundamento, quién corrige o evidencia (ver su LEEME).
4. Antes de subir a GitHub, revisar secretos (misma carpeta): `python plataforma_testing_MedFull.v2/herramientas/revisar_secretos.py`.
   Para que se revise solo en cada commit, una vez por clon: `git config core.hooksPath .githooks`.

## Iteraciones

| ID | Fecha | Alcance | Informe |
|----|-------|---------|---------|
| IT-01 | 18/11/2026 | Recorrido de rutas: login, dashboard, perfil, preferencias, equipo médico, ingresos, calendario, tipos de consulta, precios consulta, formularios, cerrar sesión (ambos perfiles: Facilitador y Doctor) | `03_TESTING/iteraciones/IT-01_2026-11-18_recorrido_rutas_pwa.md` |
| IT-02 | 20/11/2026 | Reprueba del recorrido de rutas | `03_TESTING/iteraciones/IT-02_2026-11-20_recorrido_rutas_pwa.md` |
| IT-03 | 24/11/2026 | Disponibilidad, dashboard del médico y suite automática | `03_TESTING/iteraciones/IT-03_2026-11-24_regresion_disponibilidad_dashboard.md` |
| IT-04 | 24/11/2026 | Títulos de página, servicios duplicados y perfil Facilitador | `03_TESTING/iteraciones/IT-04_2026-11-24_titulos_servicios_y_facilitador.md` |
| IT-05 | 27/11/2026 | Controles de la Guía de seguridad (encabezados, CORS, recuperación de contraseña, sesión) | `03_TESTING/iteraciones/IT-05_2026-11-27_controles_seguridad.md` |
| IT-06 | 27/11/2026 | Regresión completa con la suite actualizada (51 pruebas), Ficha clínica y perfil Facilitador | `03_TESTING/iteraciones/IT-06_2026-11-27_regresion_completa_y_ficha_clinica.md` |
| IT-07 | 27/11/2026 | Primera ronda con escritura: Formularios, Recetas, Exámenes, Disponibilidad, Preferencias, API de usuarios y registro de usuario | `03_TESTING/iteraciones/IT-07_2026-11-27_escrituras_con_datos_de_prueba.md` |
| IT-08 | 30/11/2026 | Revisión de avances sobre el mismo build: suite de 57 pruebas, servidor de identidad, HAL-041 a Normal y HAL-048 descartado | `03_TESTING/iteraciones/IT-08_2026-11-30_revision_de_avances.md` |

## Datos sensibles

Nunca registrar credenciales, RUT, nombres, correos ni teléfonos de personas reales (Ley 21.719). Las credenciales de prueba se mantienen fuera del repositorio. Las reglas completas están en [SECURITY.md](SECURITY.md).
