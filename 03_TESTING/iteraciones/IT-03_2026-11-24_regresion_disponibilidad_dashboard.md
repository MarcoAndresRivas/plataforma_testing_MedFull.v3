# IT-03 — Regresión: Disponibilidad, z-index y dashboard del médico

| Campo | Valor |
|---|---|
| Fecha | 2026-11-24 |
| Aplicación | https://proud-river-0dbcd9e0f.5.azurestaticapps.net (Azure Static Web Apps, QA) |
| Versión | build `index-Cot4xKhX` / `login-DSmn3cYx` |
| Perfil | Doctor (cuenta de prueba). El inicio de sesión lo hizo el usuario. |
| Modo | Solo lectura: diálogos abiertos y cancelados, sin guardar; no se usó Reagendar ni Cancelar hora |
| Herramienta | Playwright MCP (Chromium, 1920×945) |

## 1. Cambios informados por el desarrollador (24/11)

> Agregó la vista de disponibilidad: la Agenda muestra los pacientes agendados y las atenciones, y Disponibilidad muestra la disponibilidad del médico. Corrigió el z-index del encabezado del calendario en vista semana al abrir el diálogo de agregar disponibilidad. Agregó un dashboard para el médico; el del facilitador está pendiente.

| Cambio | Resultado | Evidencia |
|---|---|---|
| Disponibilidad separada de la Agenda | ✅ Verificado. Nuevo ícono en la barra lateral → `/calendar` («Calendario») con los bloques de disponibilidad; `/agenda` muestra solo horas agendadas. | DISPONIBILIDAD-01, 02 · AGENDA-01 |
| z-index del encabezado en vista Semana | ✅ Verificado con «Editar disponibilidad»: el encabezado queda bajo el oscurecido. «Agregar» no se abre desde la vista Semana (HAL-015). | DISPONIBILIDAD-03 |
| Dashboard del médico | ✅ Existe, con tarjetas Disponibilidad y Agenda y botones a cada vista. Observaciones en HAL-013 y HAL-014. | DASHBOARD-01 |

Otros cambios: login traducido y título «Medfull» (HAL-001 y HAL-005 verificados), «Editar disponibilidad» al hacer clic en un bloque, opción «Repetir» al agregar, estados vacíos en Documentos y Alertas, sección Chat con pestañas Chat y Grupos, rutas nuevas `/documents` y `/alerts`.

## 2. Ejecución

| Caso | Resultado | Hallazgos |
|---|---|---|
| CP-001 Carga del login | Pasa con observaciones | HAL-010, HAL-022 |
| CP-003 Login Doctor | Pasa | — |
| CP-005 Enlace de soporte | Pasa | — |
| CP-006 Dashboard | Pasa con observaciones | HAL-011, HAL-013, HAL-014 |
| CP-011 Calendario (Disponibilidad) | Pasa con observaciones | HAL-018, HAL-021, HAL-023, HAL-024 |
| CP-018 Título de página | Pasa | — (HAL-001 y HAL-005 verificados) |
| CP-019 Agregar disponibilidad | Pasa con observaciones | HAL-015, HAL-016 |
| CP-020 Editar en vista Semana (z-index) | Pasa | — |
| CP-021 Agenda | Pasa con observaciones | HAL-017, HAL-019 |
| CP-022 Chat | Falla | HAL-012 |
| CP-023 Documentos y Alertas | Pasa con observaciones | HAL-020, HAL-025 |
| CP-027 Backend único | Falla | HAL-011 |

12 casos ejecutados: 4 pasan, 6 pasan con observaciones y 2 fallan. Los demás casos quedan «No ejecutado» en esta iteración y están cubiertos por la suite automática.

## 3. Hallazgos nuevos

| ID | Severidad | Hallazgo |
|---|---|---|
| HAL-010 | Crítica | Credenciales del facilitador precargadas en el login (`login-DSmn3cYx.js`) |
| HAL-011 | Normal | El frontend mezcla el backend de producción (`/medfull`) y el de prueba (`/medfull-test-cus`) |
| HAL-012 | Normal | Chat sin servicio: `dsalud-comm-prod.azurewebsites.net` no resuelve; aviso fijo en todas las pantallas |
| HAL-013 | Normal | La tarjeta «Disponibilidad» del dashboard cuenta horas agendadas |
| HAL-014 | Menor | «Últimas Agendadas» muestra horas futuras y la imagen tapa el texto |
| HAL-015 | Menor | En vista Semana no se puede agregar disponibilidad |
| HAL-016 | Menor | «Consulta Presencial» aparece dos veces en Servicio |
| HAL-017 | Trivial | El panel de una hora agendada se titula «Agendar» |
| HAL-018 | Trivial | Escala horaria de la vista Semana sin 0 ni formato HH:MM |
| HAL-019 | Menor | Horas agendadas cercanas se superponen |
| HAL-020 | Menor | El panel lateral conserva la sección anterior |
| HAL-021 | Menor | Botones de ícono sin nombre accesible |
| HAL-022 | Trivial | Panel derecho del login vacío |
| HAL-023 | Menor | Primera carga de Disponibilidad pide el rango en UTC |
| HAL-024 | Menor | Peticiones repetidas (Staffs ×4, size=99999999) |
| HAL-025 | Menor | Rutas antiguas /documentos y /alertas quedan en blanco |

Cambios de estado: **HAL-001 y HAL-005 → Verificado**. Se quitó la fila duplicada de HAL-001 en `hallazgos.csv`.

## 4. Suite automática

Desde esta iteración, `03_TESTING/pruebas/` tiene una suite de Playwright Test (34 pruebas en 8 módulos) que reemplaza a los scripts de Python de `modulos_py_obsoleto/`, que no abrían el navegador y tenían los resultados escritos de antemano. Ver `03_TESTING/pruebas/LEEME.md`. Las pruebas marcadas **[HAL-xxx]** fallan mientras el hallazgo siga abierto.

## 5. Evidencias

En `03_TESTING/evidencias/`, con datos personales tapados ([REDACTADO]): `EV-IT03-LOGIN-01`, `DASHBOARD-01`, `DISPONIBILIDAD-01` a `05`, `AGENDA-01` y `02`, `DOCUMENTOS-01`, `ALERTAS-01`, `CHAT-01` y `RED-01` (red y código).

## 6. Pendiente

- Dashboard del facilitador (el desarrollador aún define su contenido).
- Guardar disponibilidad y «Repetir», cuando haya autorización de escritura en este ambiente.
- Confirmar contra qué backend debe trabajar proud-river (HAL-011).
