# IT-04 — Títulos de página, servicios duplicados y perfil Facilitador

| Campo | Valor |
|---|---|
| Fecha | 2026-11-24 (tarde) |
| Aplicación | https://proud-river-0dbcd9e0f.5.azurestaticapps.net (Azure Static Web Apps, QA) |
| Versión | build `index-DfBozQDX` |
| Perfiles | Doctor y Facilitador (cuentas de prueba). Los inicios de sesión los hizo el usuario. |
| Modo | Solo lectura: «Agregar Disponibilidad» abierto y cancelado, sin guardar |
| Herramienta | Playwright MCP (Chromium, 1920×945; sesión aislada para el facilitador) |

## 1. Correcciones informadas por el desarrollador

> Subió los títulos de página y corrigió los servicios duplicados al agregar disponibilidad.

| Corrección | Resultado | Evidencia |
|---|---|---|
| Títulos de página | ✅ Cada sección tiene el suyo: «Inicio | Medfull», «Agenda | Medfull», «Calendario | Medfull», «Bienvenido | Medfull» en el login. Detalle: Tipos y Precios de consulta dicen «… configurados» (HAL-031). | — |
| Servicios duplicados | ✅ Servicio muestra «Consulta Presencial» y «Teleconsulta», sin duplicados, en ambos perfiles. Con Presencial se habilitan las instituciones. **HAL-016 verificado.** | EV-IT04-DISPONIBILIDAD-01 |

## 2. Perfil Facilitador (nuevo diseño)

- **Barra lateral:** Chat, Agenda, Disponibilidad, Configuración y el menú «F». No tiene ícono de Inicio.
- **Dashboard:** el mismo del médico, con 0 horas (HAL-030; el del facilitador está en definición).
- **Agenda y Disponibilidad:** el panel lateral lista los médicos representados con buscador «Buscar médico». Al elegir uno se ven sus horas agendadas o su calendario de disponibilidad, y se puede abrir «Agregar Disponibilidad» para ese médico.
- **Configuración:** Información personal, Preferencias y Equipo médico. Las secciones del médico no están en el menú, pero **se abren por URL** (HAL-026).

## 3. Ejecución

| Caso | Resultado | Hallazgos |
|---|---|---|
| CP-001 Carga del login | Pasa con observaciones | HAL-010 |
| CP-002 Login Facilitador | Pasa | — |
| CP-018 Títulos de página | Pasa con observaciones | HAL-031 |
| CP-019 Agregar disponibilidad (servicios) | Pasa | — (HAL-016 verificado) |
| CP-028 Facilitador: dashboard | Pasa con observaciones | HAL-030 |
| CP-029 Facilitador: Agenda de un médico | Pasa con observaciones | HAL-029 |
| CP-030 Facilitador: Disponibilidad de un médico | Pasa con observaciones | HAL-028 |
| CP-031 Facilitador: Configuración y rutas del médico | Pasa con observaciones | HAL-026, HAL-027 |

8 casos ejecutados: 3 pasan y 5 pasan con observaciones.

## 4. Hallazgos nuevos

| ID | Tipo / severidad | Hallazgo |
|---|---|---|
| HAL-026 | Defecto · Normal | El facilitador abre por URL las secciones exclusivas del médico |
| HAL-027 | Defecto · Menor | Ingresos abre con un rango de fechas antiguo (19/10 – 25/10) |
| HAL-028 | Defecto · Trivial | Disponibilidad del facilitador pide médico «para ver sus pacientes» |
| HAL-029 | Observación | El facilitador aparece en su propia lista de médicos; la lista no marca el elegido |
| HAL-030 | Observación | El facilitador ve el dashboard del médico |
| HAL-031 | Defecto · Trivial | Título de Tipos y Precios de consulta distinto de su encabezado |

Cambios de estado: **HAL-016 → Verificado.** HAL-010 sigue abierto.

## 5. Suite automática

Se agregó el proyecto **facilitador** a `03_TESTING/pruebas` (CP-028 a CP-031 y HAL-026) y se actualizaron las pruebas de títulos (CP-018 espera «<Sección> | Medfull»). La suite queda en 39 pruebas, en los proyectos publico, doctor y facilitador.

## 6. Evidencias

En `03_TESTING/evidencias/` (nombres de médicos y pacientes, correos y campos tapados): `EV-IT04-DISPONIBILIDAD-01` y `EV-IT04-FACILITADOR-01` a `07`.
