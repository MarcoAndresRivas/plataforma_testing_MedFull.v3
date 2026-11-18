# PWA_LOGIN — Plataforma de Testing

Panel de resultados del testing de **PWA Login Portal** (Azure Static Web Apps), con el *Informe de Testing* embebido. Es una copia de la plataforma de testing de AleskaDATA adaptada a este proyecto.

Se abre con doble clic en `Plataforma_testing_pwa_login/index.html`: no requiere instalación ni servidor.

## Estado actual

| Indicador | Valor |
|-----------|-------|
| Iteraciones | 1 (`IT-01`, 18/11/2026) |
| Ambiente | Azure Static Web Apps (QA/Prueba) · v1.0 |
| Casos de prueba | 17 (IT-01) |
| Hallazgos | 3 activos (HAL-001, HAL-004, HAL-005) |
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
│   └── modulos/                Scripts de prueba organizados por módulo (autocontenidos)
│       ├── base.py             Clase base y utilidades compartidas
│       ├── login.py            Módulo: /auth/login
│       ├── dashboard.py        Módulo: /dashboard
│       ├── perfil.py           Módulo: /perfil, /perfil/preferencias
│       ├── equipo-medico.py    Módulo: /equipo-medico
│       ├── ingresos.py         Módulo: /ingresos
│       ├── calendar.py         Módulo: /calendar (Doctor)
│       ├── consultation-types.py Módulo: /consultation-types (Doctor)
│       ├── consultation-prices.py Módulo: /consultation-prices (Doctor)
│       ├── formularios.py      Módulo: /formularios/atencion (Doctor)
│       ├── cerrar_sesion.py    Módulo: cierre de sesión
│       ├── global.py           Módulo: consistencia global (título)
│       └── runner.py           Orquestador: ejecuta uno o todos los módulos de forma independiente
└── plataforma-testing-pwa_login/ Panel de testing (index.html, manual.html, registrador.html, css/, js/, evidencias/, herramientas/)
    ├── datos/                  CSV fuente única (iteraciones.csv, hallazgos.csv, casos.csv, ejecucion.csv)
    └── js/datos.js             Datos generados para el panel
└── README.md
```

## Actualizar

1. Editar los CSV de `03_TESTING/datos/` (ver `datos/LEEME.md`).
2. Para ejecutar pruebas de un módulo concreto:

```bash
cd 03_TESTING/modulos
python runner.py --modulo login
python runner.py --modulo dashboard
python runner.py              # ejecuta todos los módulos en orden
```

## Iteraciones

| ID | Fecha | Alcance | Informe |
|----|-------|---------|---------|
| IT-01 | 18/11/2026 | Recorrido de rutas: login, dashboard, perfil, preferencias, equipo médico, ingresos, calendario, tipos de consulta, precios consulta, formularios, cerrar sesión (ambos perfiles: Facilitador y Doctor) | `03_TESTING/iteraciones/IT-01_2026-11-18_recorrido_rutas_pwa.md` |

## Datos sensibles

Nunca registrar credenciales, RUT, nombres, correos ni teléfonos de personas reales (Ley 21.719). Las credenciales de prueba se mantienen fuera del repositorio.
