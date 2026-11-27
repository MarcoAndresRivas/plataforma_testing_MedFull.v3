# IT-06 — Regresión completa, Ficha clínica y actualización de los scripts

| Campo | Valor |
|---|---|
| Fecha | 2026-11-27 |
| Aplicación | https://proud-river-0dbcd9e0f.5.azurestaticapps.net (Azure Static Web Apps, QA) |
| Versión | build `index-C8kCgWpM` (el mismo de IT-05, publicado el 26/11/2026 a las 17:39, hora de Chile) |
| Perfiles | Doctor y Facilitador (cuentas de prueba). Los inicios de sesión los hizo el tester. |
| Modo | Solo lectura: ninguna escritura en el recorrido ni en la suite (la suite falla si hay un POST, PUT, PATCH o DELETE a Medfull) |
| Herramientas | Suite de Playwright Test (51 pruebas) y Playwright MCP para el recorrido exploratorio |

## 1. Para qué sirven los scripts y qué se actualizó

La suite de `03_TESTING/pruebas` tiene un archivo por módulo. Reemplazó a los scripts de Python de `modulos_py_obsoleto`, que no abrían el navegador y tenían el resultado escrito de antemano. Cada prueba abre la pantalla real, revisa títulos, campos, diálogos y red, y guarda capturas con los datos personales tapados. Las pruebas `[HAL-xxx]` fallan mientras el hallazgo sigue abierto, así que cada corrida es una regresión.

Para este build se recorrieron todas las rutas del router de la aplicación y se actualizaron los scripts:

| Cambio | Archivo | Motivo |
|---|---|---|
| Nuevo: Ficha clínica (CP-040, [HAL-038], [HAL-039]) | `modulos/doctor/ficha_clinica.spec.ts` | Ruta `/ficha-clinica/:id` sin cobertura |
| Títulos de Cuestionarios, Recetas y Exámenes predeterminados en CP-018 | `modulos/doctor/global.spec.ts` | Rutas sin revisión de título |
| Nuevo: consola sin datos personales (CP-042, [HAL-040]) | `modulos/doctor/global.spec.ts` | Hallazgo nuevo |
| [HAL-021] revisa todos los botones del Dashboard y de Disponibilidad, y que no haya botones anidados | `modulos/doctor/global.spec.ts` | Antes revisaba solo la barra lateral |
| CP-027 [HAL-011] falla ante cualquier petición a producción | `modulos/doctor/global.spec.ts` | La versión anterior pasaba si el recorrido usaba un solo backend, aunque fuera el de producción |
| [HAL-026] incluye las tres pantallas de Formularios | `modulos/facilitador/facilitador.spec.ts` | El facilitador también las abre por URL |
| Íconos de la barra por nombre accesible y no por posición | `fixtures.ts`, `facilitador.spec.ts` | El facilitador ganó el ícono Dashboard y CP-029 a CP-031 fallaban por eso |
| Tapa los pacientes de «Pacientes hoy» y el nombre y la fecha de nacimiento del Perfil | `fixtures.ts`, `configuracion.spec.ts` | Se vieron en 3 capturas; se taparon a mano antes de subirlas |
| `ITERACION=IT-06` produce `EV-IT06-…` | `fixtures.ts` | Producía `EV-IT-06-…` |

## 2. Resultado de la suite

51 pruebas: **34 pasan, 14 fallan y 3 se saltan** (HAL-010, HAL-012 y HAL-025, riesgos aceptados). Las 14 fallas corresponden a hallazgos abiertos. El detalle está en `EV-IT06-SUITE-01_resultados.txt`. La corrida completa fue con `ejecutar_pruebas.ps1 -Iteracion IT-06`; `facilitador.spec.ts` y `global.spec.ts` se volvieron a correr tras corregir los scripts.

## 3. Hallazgos

**Corregidos (verificados):**

| ID | Hallazgo | Cómo se verificó |
|---|---|---|
| HAL-015 | En vista Semana no se podía agregar disponibilidad | Prueba [HAL-015] pasa |
| HAL-017 | El panel de una hora se titulaba «Agendar» | Ahora «Detalle de la hora»; prueba [HAL-017] pasa |
| HAL-021 | Botones de ícono sin nombre accesible | aria-label en la barra, «Eliminar disponibilidad» y sin botones anidados; prueba ampliada pasa |
| HAL-027 | Ingresos abría con un rango antiguo | Abre con el período actual (27/10 a 27/11) |
| HAL-030 | El facilitador veía el dashboard del médico | Tiene su propio dashboard (Agenda y Equipo médico) |

**Nuevos:**

| ID | Severidad | Hallazgo |
|---|---|---|
| HAL-038 | Normal | «Ver ficha clínica» abre una pestaña nueva que cae en el login |
| HAL-039 | Menor | La Ficha clínica deja un 404 sin manejar |
| HAL-040 | Menor | La consola muestra datos del usuario y mensajes de depuración |

**Siguen abiertos:** HAL-011 (la Agenda pide a producción), HAL-014, HAL-018 (parcial: formato H:MM, pero parte en 1:00), HAL-020, HAL-022, HAL-024, HAL-026 (ahora 7 secciones), HAL-028, HAL-029, HAL-031 y los de seguridad HAL-032 a HAL-037.

## 4. Qué no se probó

- **Atención médica (`/mc/:id`, CP-041):** es la teleconsulta. Al cargar pide cámara y micrófono y carga recetas y exámenes de la atención; abrirla con una hora real podría iniciar o marcar una atención. Requiere una hora de prueba acordada con el equipo.
- **Ficha clínica como facilitador:** sería pedir datos de salud con el token de otro rol (control SEG-1.2, pendiente de autorización).
- **Edición de un formulario (`/formularios/:formId/editar`):** abre el editor con «Guardar»; queda para una ronda con datos de prueba.

## 5. Evidencias

30 archivos `EV-IT06-*`: 27 capturas de la suite (3 tapadas a mano: Agenda, Ficha clínica y Perfil), `EV-IT06-SUITE-01_resultados.txt`, `EV-IT06-FICHA-02_enlace_nueva_pestana_y_404.txt` y `EV-IT06-CONSOLA-01_depuracion_y_datos_personales.txt`.
