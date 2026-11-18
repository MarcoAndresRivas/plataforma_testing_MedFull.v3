# IT-01 — Recorrido de rutas PWA (ambiente de prueba Azure SWA)

**Fecha:** 2026-11-18
**Ambiente:** https://proud-river-0dbcd9e0f.5.azurestaticapps.net (Azure Static Web Apps, QA/Prueba) · v1.0
**Estándares aplicados:** IEEE 1012 (V&V), IEEE 1008, ISO/IEC/IEEE 29119-3, ISO/IEC 25010, Ley 21.719 (Chile) — datos de prueba únicamente, sin datos reales de usuarios.
**Perfiles probados:** Facilitador (efuentealba+facilitador@json.cl) y Doctor (munoz.luman+doctor@gmail.com) — credenciales de prueba, no registradas en CSV ni scripts.

## 1. Matriz de rutas verificadas (testeo real en entorno vivo)

| # | Ruta | Módulo | Facilitador | Doctor | Hallazgos |
|---|------|--------|-------------|--------|-----------|
| 1 | `/auth/login` | Login | Pasa con obs. | Pasa con obs. | HAL-001, HAL-005 |
| 2 | `/dashboard` | Dashboard | Pasa | Pasa | — |
| 3 | `/perfil` | Perfil | Pasa | Pasa | — |
| 4 | `/perfil/preferencias` | Preferencias | Pasa | Pasa | — |
| 5 | `/equipo-medico` | Equipo médico | Pasa | Pasa | — |
| 6 | `/ingresos` | Ingresos | Pasa | Pasa | — |
| 7 | `/calendar` | Calendario | — | Pasa | — |
| 8 | `/consultation-types` | Tipos de consulta | — | Pasa | — |
| 9 | `/consultation-prices` | Precios consulta | — | Pasa | — |
| 10 | `/formularios/atencion` | Formularios de atención | — | Pasa | — |
| 11 | Cerrar sesión → `/auth/login` | Cerrar sesión | Pasa | — | — |
| 12 | Acceso a `/dashboard` sin sesión | Cerrar sesión | Pasa | — | — |

## 2. Recorrido ejecutado (módulo por módulo)

### 2.1 Módulo Login — `/auth/login`
- Campos: Correo electrónico, Contraseña, enlace «¿Olvidó su contraseña?», soporte `soporte@dreamsit.cl`.
- Botón: «Iniciar sesión» con validación HTML5.
- Autenticación exitosa con perfil **Facilitador** y **Doctor**. Redirección a `/dashboard`.
- Hallazgo: título de página muestra «🐴 titulo pagina» (clave i18n sin traducir).

### 2.2 Módulo Dashboard — `/dashboard`
- Pantalla de inicio tras login exitoso para ambos perfiles.
- Muestra "Base operacional — Shell principal de Medfull HD Web".
- Menú de navegación lateral con ítems según el perfil.

### 2.3 Módulo Perfil — `/perfil`
- Muestra datos del facilitador: nombre, apellido, segundo apellido, género, identificación, código médico, fecha de nacimiento, país, teléfono, correo electrónico, perfil de LinkedIn, firma, E-TOKEN.
- Campo "País" muestra "Cargando..." (posible carga asíncrona pendiente).

### 2.4 Módulo Preferencias — `/perfil/preferencias`
- Muestra: Sonido en notificaciones, Abrir mensaje de chat al llegar un mensaje nuevo, ¿Tienes E-Token?, Cambiar contraseña.

### 2.5 Módulo Equipo médico — `/equipo-medico`
- Muestra tabla con columnas: Nombre, Rol, Principal, Participantes.
- Botón "Agregar equipo médico".

### 2.6 Módulo Ingresos — `/ingresos`
- Muestra: Total recaudado $0, Pagado por Medfull $0, Pendiente de pago $0.
- Cuenta bancaria, filtro de fechas (Todo, 19/10/2026, 25/10/2026), tabla "Sin Datos".

### 2.7 Módulos exclusivos de Doctor
- `/calendar` — Calendario médico.
- `/consultation-types` — Tipos de consulta.
- `/consultation-prices` — Precios de consulta.
- `/formularios/atencion` — Formularios de atención.
- `/formularios/cuestionarios` — Cuestionario de atención.
- `/formularios/recetas-predeterminadas` — Recetas predeterminadas.
- `/formularios/examenes-predeterminados` — Exámenes predeterminados.

### 2.8 Módulo Cierre de sesión
- Cierre de sesión correcto, retorno a `/auth/login`.
- Acceso a `/dashboard` sin sesión redirige al login (página pública).

## 3. Hallazgos IT-01

| ID | Severidad | Tipo | Estado | Módulo | Descripción |
|----|-----------|------|--------|--------|-------------|
| HAL-001 | Menor | Documentación | Abierto | Login | `<title>` muestra «🐴 titulo pagina» — clave i18n sin traducir en todas las pantallas. Confirmado en testeo real. |
| HAL-004 | — | Observación | Abierto | Perfil | Trigger del menú muestra «F» en lugar de avatar. Inconsistencia de UI entre perfiles. |
| HAL-005 | Normal | Defecto | Abierto | Login | Clave i18n expuesta en título de página en todas las rutas. |

**Hallazgos activos:** 3 (HAL-001, HAL-004, HAL-005)

## 4. Riesgos conocidos (pendiente de cierre)

- Claves i18n incompletas (`titulo pagina`) en todas las rutas.
- Trigger inconsistente del menú de usuario («F» vs avatar).
- Campo "País" en perfil muestra "Cargando..." sin resolver.

## 5. Cumplimiento Ley 21.719 (Chile)

- Se utilizaron únicamente cuentas de prueba proporcionadas por el solicitante.
- Las credenciales nunca se escriben en CSV ni en scripts; el tester inicia sesión a mano en el navegador.
- No se clonaron datos de producción en ambiente de QA/Staging.
- Se recomienda aplicar pseudoanonimización o datos sintéticos en cualquier prueba que involucre información de usuarios.

## 6. Recomendaciones

1. Completar las claves i18n pendientes (`titulo pagina`).
2. Unificar el componente trigger del menú de usuario entre perfiles.
3. Revisar el campo "País" en el perfil que muestra "Cargando..." indefinidamente.
4. En la siguiente iteración, solo se vuelve a revisar el módulo modificado (estructura por módulos en `03_TESTING/modulos/`).

Evidencia: capturas de pantalla por ruta almacenadas en `03_TESTING/evidencias/`.
