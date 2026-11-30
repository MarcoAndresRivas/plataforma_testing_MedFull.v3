// Editorial text of the embedded report: the parts that cannot be derived from the data.
// Edit this file by hand. actualizar_panel.py never touches it.
// Everything else in the report (counts, findings, versions, dates, environment, case lists, criteria states) comes from DATOS.
// Elements with data-texto="<key>" show the value of that key (arrays are joined with « · »).
var INFORME_TEXTOS = {
    // Current version of the user manual (manual_usuario). It is not part of the testing CSVs.
    versionManual: 'Manual de Usuario Profesionales v.5 (borrador, 24/11/2026)',

    // Header and section 1.
    autor: {
        nombre: 'Ingeniero Civil Informático',
        firma: 'Ingeniero Civil Informático - Asesor Estratégico'
    },
    // Hosting of the tested environment; the environment name itself comes from the last iteration.
    plataformaEntorno: 'proud-river-0dbcd9e0f.5.azurestaticapps.net (Azure Static Web Apps, QA)',

    // Standards: section 1, section 3, report footnote and page footer.
    normas: ['ISO/IEC/IEEE 29119 (partes 2 y 3)', 'ISO/IEC 25010:2023', 'IEEE 1012', 'Ley 21.719 (Chile)', 'Guía de seguridad para desarrollo y revisión'],

    // Section 1: document type according to ISO/IEC/IEEE 29119-3.
    tipoDocumento: 'Informe de finalización de pruebas (Test Completion Report, ISO/IEC/IEEE 29119-3)',

    // Line under each section title: the part of the standards that the section covers.
    norma: {
        s1: 'ISO/IEC/IEEE 29119-3 · Informe de finalización: información específica del documento (identificación, emisor, versión)',
        s2: 'ISO/IEC/IEEE 29119-3 · Informe de finalización: introducción (alcance y referencias; la base de prueba es el manual de usuario)',
        s3: 'ISO/IEC/IEEE 29119-3 · Informe de finalización: resumen de las pruebas realizadas',
        s4: 'ISO/IEC/IEEE 29119-3 · Informe de finalización: resumen de las pruebas realizadas (entornos de prueba)',
        s5: 'ISO/IEC/IEEE 29119-3 · Informe de finalización: evaluación de la finalización de las pruebas',
        s6: 'ISO/IEC/IEEE 29119-3 · Informe de finalización: medidas de prueba (resultados de ejecución)',
        s7: 'ISO/IEC/IEEE 29119-3 · Medidas de prueba (incidentes) · ISO/IEC 25010 · Características de calidad del producto',
        s8: 'ISO/IEC/IEEE 29119-3 · Medidas de prueba: incidentes de documentación, separados de los defectos del producto',
        s9: 'ISO/IEC 25010 · Flexibilidad (adaptabilidad a distintos dispositivos y tamaños de pantalla)',
        s10: 'Guía de seguridad para desarrollo y revisión (secciones 1 a 5 y ficha «Control revisado») · ISO/IEC 25010 · Seguridad (confidencialidad, integridad, autenticidad y responsabilidad)',
        s11: 'ISO/IEC/IEEE 29119-3 · Informe de finalización: desviaciones respecto de lo planificado, factores que bloquearon el avance y riesgos residuales',
        s12: 'ISO/IEC/IEEE 29119-3 · Informe de finalización: evaluación frente a los criterios de salida del plan de pruebas'
    },

    // Sections 2 and 10: products excluded from the scope.
    exclusiones: [
        { elemento: 'Pruebas de carga', motivo: 'exigen un ambiente dedicado', razon: 'No hay ambiente de pruebas dedicado para carga o estrés.' },
        { elemento: 'Pruebas de seguridad que envían correos o usan tokens de otro rol', motivo: 'exigen datos de prueba acordados (buzón de prueba, segundo usuario) y quedan como controles pendientes en la sección 10', razon: 'La guía de seguridad indica que la revisión no autoriza por sí sola envíos a usuarios reales ni cambios de infraestructura. Desde IT-05 los controles de solo lectura están en alcance y desde IT-07 también las escrituras con la cuenta de prueba.' },
        { elemento: 'Atención médica, Reagendar y Cancelar hora', motivo: 'necesitan un paciente de prueba con una hora agendada, y la app de Profesionales no crea pacientes ni horas (el registro de usuarios está roto, HAL-046)', razon: 'Pendiente hasta contar con un paciente de prueba creado desde la app de pacientes o por el equipo.' }
    ],

    // Section 10: other items not tested that are not test cases.
    noProbadoOtros: [
        { elemento: 'Escrituras (desde IT-07)', estado: 'Por diseño', razon: 'IT-01 a IT-06 fueron de solo lectura. Desde IT-07 el tester autoriza escrituras con la cuenta de prueba aunque queden en producción: todo se marca «PRUEBA QA», se borra en la misma prueba, se registra en EV-IT07-ESCRITURAS-01 y el navegador bloquea cualquier escritura a medfull/v2.' },
        { elemento: 'Inicio de sesión automatizado', estado: 'Por diseño', razon: 'El tester ingresa manualmente (npm run login); la suite reutiliza la sesión guardada y las credenciales no se escriben en scripts ni en los datos.' }
    ],

    // Section 3.
    metodologia: [
        'Testing exploratorio guiado por la aplicación en ejecución y el alcance definido en el plan de pruebas',
        'Ejecución asistida con Playwright: navegación, capturas de pantalla, consola y red (códigos HTTP) en cada pantalla',
        'Clasificación de hallazgos por tipo ({tipos}) y severidad ({severidades})',
        'Clasificación de los defectos por característica de calidad del producto (ISO/IEC 25010)',
        'Trazabilidad caso → hallazgo → evidencia',
        'Revisión de controles según la Guía de seguridad para desarrollo y revisión (desde IT-05): por control, un caso permitido, un caso denegado y, si corresponde, la falla de la dependencia; registro separado de lo verificado en código del frontend publicado, en la suite automática y en el entorno desplegado',
        'Evidencia mínima: rutas, estados HTTP y efecto observado; nunca contraseñas, tokens, cookies ni datos personales (revisar_secretos.py antes de cada commit)',
        'Pruebas con escritura (desde IT-07): cuenta de prueba, datos marcados «PRUEBA QA IT-0X», limpieza en la misma prueba, registro de cada petición de escritura y bloqueo en el navegador de toda escritura al backend de producción (medfull/v2)',
        'Normas de referencia: {normas}'
    ],
    herramientas: [
        ['Chromium (Playwright)', 'Navegador de ejecución, sesión aislada'],
        ['Playwright MCP', 'Recorridos exploratorios: navegación, capturas, consola y red de cada pantalla (IT-01 a IT-04)'],
        ['Playwright Test (03_TESTING/pruebas)', 'Suite automática de regresión: 57 pruebas en los proyectos publico, doctor y facilitador (desde IT-03); desde IT-05 incluye las pruebas de seguridad de encabezados, CORS, recuperación de contraseña y sesión, y desde IT-08 las del servidor de identidad (HAL-041, HAL-046, HAL-047)'],
        ['Playwright APIRequest', 'Encabezados HTTP del sitio y de la API (HSTS, CSP, nosniff, CORS) con GET y OPTIONS sin sesión (IT-05)'],
        ['herramientas/revisar_secretos.py', 'Revisión del repositorio antes de cada commit: correos, RUT, JWT, tokens y contraseñas (gancho .githooks/pre-commit)'],
        ['proud-river-0dbcd9e0f.5.azurestaticapps.net', 'Ambiente probado (QA)'],
        ['HTML + CSS + JavaScript', 'Plataforma de reporte tipo Allure Report'],
        ['CSV', 'Fuente de datos de casos, hallazgos y ejecuciones']
    ],

    // Section 9.
    webMovil: {
        web: {},
        sinCaso: [{ elemento: 'PWA Login Portal completo', web: 'Probado en escritorio (1920 px)', movil: 'No probado: la aplicación es orientada a escritorio' }]
    },

    // Section 11, exit criteria.
    criterios: {
        ejecucion: 'Todos los casos del alcance ejecutados',
        criticos: 'Defectos críticos corregidos',
        regresion: {
            nombre: 'Pruebas de regresión aprobadas',
            estado: 'NO APLICA',
            evidencia: 'Ninguna iteración reprobó correcciones todavía'
        },
        seguridad: 'Controles de seguridad de la guía sin hallazgos graves',
        documentacion: 'Documentación actualizada',
        evidencias: 'Evidencias archivadas'
    },

    // Section 11, steps required before a release.
    pasosLiberacion: [
        'corrección de los defectos críticos',
        're-prueba de los casos que fallan',
        'corrección de los controles de seguridad con hallazgo y verificación de los pendientes que requieren autorización (sección 10)',
        'validación de los defectos normales abiertos',
        'nueva ronda de regresión completa'
    ]
};
