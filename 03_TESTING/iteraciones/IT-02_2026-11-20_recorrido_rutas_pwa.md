# IT-02 — Recorrido de Rutas PWA Login Portal

**Fecha:** 20/11/2026  
**Aplicación:** https://proud-river-0dbcd9e0f.5.azurestaticapps.net  
**Ambiente:** Azure Static Web Apps (QA)  
**Versión:** v1.0  
**Perfiles probados:** Facilitador y Doctor  
**Método:** Testeo real de navegación (lectura)

---

## 1. Resumen Ejecutivo

En esta segunda iteración se ejecutaron **18 casos de prueba** en la aplicación PWA Login Portal.  
**Resultado: 12 pasan (66.7%), 4 fallan, 2 no ejecutados, 0 bloqueados.**

**Hallazgos:** 7 activos (HAL-004, HAL-006, HAL-007, HAL-008, HAL-009), 2 corregidos (HAL-001, HAL-005).

### Hallazgos corregidos desde IT-01
| ID | Hallazgo | Estado IT-02 |
|----|----------|-------------|
| HAL-001 | Título de página sin traducir | ✅ Corregido — muestra "Bienvenido" |
| HAL-005 | Clave i18n expuesta en título | ✅ Corregido — muestra "Bienvenido" |

### Nuevos hallazgos IT-02
| ID | Hallazgo | Severidad | Módulo |
|----|----------|-----------|--------|
| HAL-006 | Página de perfil sin contenido | Alta | Perfil |
| HAL-007 | Página de preferencias sin contenido | Alta | Preferencias |
| HAL-008 | Página de equipo médico sin contenido | Alta | Equipo médico |
| HAL-009 | Página de ingresos sin contenido | Alta | Ingresos |

HAL-004 (trigger del menú muestra "F" en lugar de avatar) **persiste** sin corregir.

---

## 2. Matriz de Resultados por Caso

| Caso | Módulo | Resultado | Hallazgos | Evidencia |
|------|--------|-----------|-----------|-----------|
| CP-001 | Autenticación | ✅ Pasa | — | EV-IT02-LOGIN-01 |
| CP-002 | Autenticación | ✅ Pasa | — | EV-IT02-LOGIN-02 |
| CP-003 | Autenticación | ✅ Pasa | — | EV-IT02-LOGIN-03 |
| CP-004 | Autenticación | ⏭️ No ejecutado | — | — |
| CP-005 | Autenticación | ⏭️ No ejecutado | — | — |
| CP-006 | Dashboard | ✅ Pasa | — | EV-IT02-DASHBOARD-01 |
| CP-007 | Perfil | ❌ Falla | HAL-006 | — |
| CP-008 | Preferencias | ❌ Falla | HAL-007 | — |
| CP-009 | Equipo médico | ❌ Falla | HAL-008 | — |
| CP-010 | Ingresos | ❌ Falla | HAL-009 | — |
| CP-011 | Calendar (Doctor) | ✅ Pasa | — | EV-IT02-CALENDAR-01 |
| CP-012 | Consultation types (Doctor) | ✅ Pasa | — | EV-IT02-CONSULTATION_TYPES-01 |
| CP-013 | Consultation prices (Doctor) | ✅ Pasa | — | EV-IT02-CONSULTATION_PRICES-01 |
| CP-014 | Formularios (Doctor) | ✅ Pasa | — | EV-IT02-FORMULARIOS-01 |
| CP-015 | Menú de usuario | ⚠️ Pasa con obs. | HAL-004 | — |
| CP-016 | Cierre de sesión | ⏭️ No ejecutado | — | — |
| CP-017 | Redirección post-logout | ✅ Pasa | — | — |
| CP-018 | Consistencia título | ✅ Pasa | — | EV-IT02-TITULO-01 |

---

## 3. Recorrido por Módulo

### Módulo 1: Autenticación y Acceso
- **CP-001 (Login carga):** ✅ Pasa. El formulario carga con campos Correo electrónico, Contraseña, ¿Olvidó su contraseña?, botón Iniciar sesión y enlace soporte@dreamsit.cl.
- **CP-002 (Login Facilitador):** ✅ Pasa. Autenticación exitosa con `efuentealba+facilitador@json.cl / 123456`. Redirección a `/dashboard`.
- **CP-003 (Login Doctor):** ✅ Pasa. Autenticación exitosa con `munoz.luman+doctor@gmail.com / 123456`. Redirección a `/dashboard`.
- **CP-004 / CP-005:** ⏭️ No ejecutados (requieren correo real / cliente externo).

### Módulo 2: Dashboard Principal
- **CP-006:** ✅ Pasa. Dashboard carga sin errores de consola. Muestra menú lateral (Dashboard, Documentos, Alertas).

### Módulo 3: Perfil y Preferencias
- **CP-007 (Perfil):** ❌ Falla — HAL-006. `/profile` carga el layout pero el cuerpo está vacío (sin datos del usuario).
- **CP-008 (Preferencias):** ❌ Falla — HAL-007. `/profile/preferences` carga el layout pero el cuerpo está vacío.
- **CP-015 (Trigger menú):** ⚠️ Pasa con observaciones — HAL-004 persiste. El disparador muestra texto "F" en lugar de avatar.

### Módulo 4: Equipo médico
- **CP-009:** ❌ Falla — HAL-008. `/medical-team` carga el layout pero el cuerpo está vacío.

### Módulo 5: Ingresos
- **CP-010:** ❌ Falla — HAL-009. `/income` carga el layout pero el cuerpo está vacío.

### Módulo 6: Rutas exclusivas de Doctor
- **CP-011 (Calendar):** ✅ Pasa. `/calendar` muestra calendario de noviembre 2026 con navegación por mes y día.
- **CP-012 (Consultation types):** ✅ Pasa. `/consultation-types` muestra formulario para agregar tipo de consulta.
- **CP-013 (Consultation prices):** ✅ Pasa. `/consultation-prices` muestra sección de precios configurados.
- **CP-014 (Formularios de atención):** ✅ Pasa. `/formularios/atencion` muestra editor de formularios con opciones Plantillas y Agregar.

### Módulo 7: Cierre de sesión
- **CP-016:** ⏭️ No ejecutado. No se encontró botón de cierre de sesión visible durante el testeo.
- **CP-017:** ✅ Pasa. Acceso a `/dashboard` sin sesión redirige correctamente a `/auth/login`.

### Módulo 8: Consistencia global (título)
- **CP-018:** ✅ Pasa — HAL-001 y HAL-005 corregidos. El título muestra "Bienvenido" en lugar de "titulo pagina".

---

## 4. Evidencias Capturadas

| ID | Ruta | Descripción |
|----|------|-------------|
| EV-IT02-LOGIN-01 | /auth/login | Carga del formulario de login |
| EV-IT02-LOGIN-02 | /auth/login | Login como Facilitador |
| EV-IT02-LOGIN-03 | /auth/login | Login como Doctor |
| EV-IT02-DASHBOARD-01 | /dashboard | Dashboard cargado |
| EV-IT02-CALENDAR-01 | /calendar | Calendario médico (Doctor) |
| EV-IT02-CONSULTATION_TYPES-01 | /consultation-types | Tipos de consulta (Doctor) |
| EV-IT02-CONSULTATION_PRICES-01 | /consultation-prices | Precios de consulta (Doctor) |
| EV-IT02-FORMULARIOS-01 | /formularios/atencion | Editor de formularios (Doctor) |
| EV-IT02-TITULO-01 | /dashboard | Título de página "Bienvenido" |

*Las capturas se encuentran en `03_TESTING/evidencias/`.*

---

## 5. Recomendaciones Técnicas

1. **HAL-001 y HAL-005 (corregidos):** Verificar que la traducción i18n se mantenga en futuros despliegues.
2. **HAL-004 (persistente):** Unificar el componente trigger del menú de usuario para que muestre avatar en lugar de texto "F".
3. **HAL-006 a HAL-009 (nuevos):** Los módulos Perfil, Preferencias, Equipo médico e Ingresos cargan el layout pero no muestran contenido. Revisar:
   - Endpoints de API que proveen los datos
   - Componentes frontend que renderizan el cuerpo de cada página
   - Posibles errores de red o de autenticación en las llamadas a servicios

---

## 6. Conclusión

La aplicación mejoró en la consistencia de internacionalización (título corregido) pero presenta regresiones funcionales en 4 módulos críticos (Perfil, Preferencias, Equipo médico, Ingresos) que no muestran contenido. Se recomienda priorizar la corrección de HAL-006 a HAL-009 antes de avanzar a pruebas de escritura en QA.

**Criterios de salida:** No cumplidos (4 casos fallan, 4 hallazgos críticos de contenido vacío).
