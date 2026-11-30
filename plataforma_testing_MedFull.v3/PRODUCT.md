# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Tres públicos con el mismo peso (confirmado): líderes o gestión que deciden qué corregir y cuándo (leen en lenguaje simple), equipos que corrigen (Frontend, Backend/API, Servidor de identidad, Infraestructura Azure) y QA que ejecuta iteraciones y registra resultados.

## Product Purpose

Panel de la plataforma de testing de MedFull.v2 (versión v3, centrada en hallazgos). Muestra el estado de calidad por iteración: hallazgos críticos y bloqueantes abiertos, verificación, quién corrige, qué hacer, evidencias, casos, informe final. Éxito: cualquiera de los tres públicos sabe qué requiere atención y qué revisar en la próxima iteración, sin pedir explicaciones.

## Positioning

Los hallazgos son la portada, con explicación en palabras simples, subestados calculados desde las repruebas y un plan «Para revisar» ordenado. Se alimenta de la misma fuente (`03_TESTING/datos`) que la v2.

## Operating Context

Se ejecuta `actualizar_panel.py` tras registrar cada iteración; genera `js/datos.js`. Se abre como archivos estáticos. Las vistas se comparten por URL (`index.html#hallazgos?...`). El Informe Final se imprime.

## Capabilities and Constraints

- Solo HTML, CSS y JS planos, sin framework ni build (confirmado).
- El Informe Final debe quedar bien impreso (confirmado).
- Debe convivir con la v2: misma fuente de datos, la v2 sigue funcionando igual (confirmado).
- Solo roles, nunca nombres de personas.
- `actualizar_panel.py` rechaza hallazgos activos sin `verificacion`, `fundamento`, `accion_sugerida`, `corrige_en` y evidencia.
- Escala de severidad: Crítica, Normal, Menor, Trivial.

## Evidence on Hand

Datos reales de iteraciones en `js/datos.js`, evidencias en `evidencias/`, `manual.html` y `registrador.html`. Sin testimonios ni métricas externas.

## Product Principles

- Lo que requiere atención va primero.
- Explicar en palabras simples, sin perder el detalle técnico a un clic.
- Una vista, un enlace: todo estado compartible por URL.
- Nunca afirmar más de lo verificado («Impacto por confirmar»).
- La v2 no se rompe.

## Accessibility & Inclusion

Sin estándar formal declarado. Pendiente de decidir.
