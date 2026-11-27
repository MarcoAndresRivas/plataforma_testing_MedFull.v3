# Plan de pruebas — MedFull.v2

Plan de pruebas de PWA Login Portal (Azure Static Web Apps) según ISO/IEC/IEEE 29119-3. Se edita a mano; el panel no lo renderiza.

## Objetivo

1. Verificar el recorrido de rutas públicas y autenticadas del portal: login, dashboard, perfil, preferencias, equipo médico, ingresos, calendario, tipos de consulta, precios consulta, formularios y cierre de sesión.
2. Registrar diferencias entre la aplicación y el comportamiento esperado como hallazgos trazables.
3. Validar cumplimiento de la Ley 21.719 (Chile): uso exclusivo de cuentas de prueba, sin datos personales reales.

## Alcance

| Módulo | Ruta | Perfiles | Tipo |
|--------|------|----------|------|
| Login | `/auth/login` | Público (sin autenticación) | Lectura |
| Dashboard | `/dashboard` | Facilitador, Doctor | Lectura |
| Perfil | `/perfil` | Facilitador, Doctor | Lectura |
| Preferencias | `/perfil/preferencias` | Facilitador, Doctor | Lectura |
| Equipo médico | `/equipo-medico` | Facilitador, Doctor | Lectura |
| Ingresos | `/ingresos` | Facilitador, Doctor | Lectura |
| Calendario | `/calendar` | Doctor | Lectura |
| Tipos de consulta | `/consultation-types` | Doctor | Lectura |
| Precios consulta | `/consultation-prices` | Doctor | Lectura |
| Formularios de atención | `/formularios/atencion` | Doctor | Lectura |
| Cierre de sesión | `/auth/login` (post-logout) | Facilitador, Doctor | Lectura y escritura |

Fuera de alcance: pruebas de carga, pruebas de seguridad formales, pruebas de escritura en endpoints de backend, integración con sistemas externos, web de pacientes y pago Webpay.

## Base de prueba

- Ambiente: `https://proud-river-0dbcd9e0f.5.azurestaticapps.net` (Azure Static Web Apps, QA/Prueba).
- Cuentas de prueba proporcionadas por el solicitante (credenciales no se registran en CSV ni scripts; el tester inicia sesión a mano en el navegador).
- Referencia: aplicación en ejecución (no hay manual de usuario entregado).

## Enfoque

- Iteraciones `IT-NN`; casos `CP-NNN` organizados por módulo.
- Cada módulo de prueba es un script autocontenido en `03_TESTING/modulos/`.
- Resultados: `Pasa`, `Pasa con observaciones`, `Parcial`, `Falla`, `Bloqueado`, `No ejecutado`, `Fuera de alcance`.
- Herramienta: navegación real con capturas de pantalla en cada pantalla.

## Criterios de salida

- Todos los casos del alcance ejecutados.
- Sin defectos Bloqueantes ni Críticos activos.
- Evidencias archivadas por módulo.
- Hallazgos de Documentación resueltos o con plan de acción.

## Estándares aplicados

- IEEE 1012 (Verificación y Validación de Software).
- IEEE 1008 (Unit Testing / pruebas de unidad por módulo).
- ISO/IEC/IEEE 29119-3 (documentación de pruebas).
- ISO/IEC 25010 (características de calidad de software).
- Ley N.º 21.719 (Chile, protección de datos personales): datos sintéticos y de prueba únicamente.
