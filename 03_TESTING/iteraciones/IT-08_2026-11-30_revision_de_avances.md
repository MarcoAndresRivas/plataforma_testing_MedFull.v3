# IT-08 — Revisión de avances, servidor de identidad y scripts al día

| Campo | Valor |
|---|---|
| Fecha | 2026-11-30 |
| Aplicación | https://proud-river-0dbcd9e0f.5.azurestaticapps.net (Azure Static Web Apps, QA) |
| Versión | build `index-C8kCgWpM`, el mismo de IT-05 a IT-07 (`Last-Modified` 26/11/2026 17:39, hora de Chile): no hubo despliegue del frontend |
| Perfiles | Doctor y Facilitador (cuentas de prueba). Los inicios de sesión los hizo el tester. |
| Modo | Solo lectura. La suite falla si hay un POST, PUT, PATCH o DELETE a Medfull. Las revisiones HTTP fueron GET y OPTIONS sin credenciales |
| Herramientas | Suite de Playwright Test (57 pruebas) y Playwright MCP para las revisiones HTTP |

## 1. Resumen

No se corrigió ningún hallazgo: el frontend es el mismo build y el backend y el servidor de identidad responden igual, salvo un cambio menor en el servidor de identidad. Se repasó el plan «Para revisar» del panel v3 en orden: primero HAL-041, luego seguridad de severidad Normal, nuevos de IT-07 y los que no se habían vuelto a mirar.

| Resultado | Cantidad | Hallazgos |
|---|---|---|
| Persiste | 19 | HAL-011, 014, 018, 020, 022, 023, 024, 026, 031, 032, 033, 034, 035, 036, 037, 040, 041, 046 y 047 (este con un cambio parcial) |
| No se reproduce (se descarta) | 1 | HAL-048 |
| No probado | 11 | HAL-013, 019, 028, 029, 038, 039, 042, 043, 044, 045 y 049 |

Los riesgos aceptados (HAL-010, HAL-012 y HAL-025) siguen omitidos en la suite. Quedan 30 hallazgos activos.

## 2. Decisión sobre HAL-041

El responsable del testing bajó HAL-041 de **Crítica a Normal** para priorizar las revisiones funcionales en QA. Queda registrado con su condición:

- El secreto sigue publicado en el bundle (prueba `[HAL-041]` de `identidad.spec.ts`; el valor no se lee ni se guarda).
- El secreto es del servidor de identidad **de producción** (`dsalud-identity-prod`), cuyos tokens aceptan las APIs que también usa producción. Por eso la verificación sigue en «Impacto por confirmar».
- Vuelve a Crítica si se confirma que el cliente `WebMedicClient` admite `client_credentials`. Para cerrarlo basta revisar los grant types de ese cliente en el servidor de identidad.

## 3. Scripts actualizados

| Cambio | Archivo | Motivo |
|---|---|---|
| Nuevo: `[HAL-041]` secreto en el bundle, sin mostrar su valor | `modulos/publico/identidad.spec.ts` | Hallazgo de IT-07 sin prueba |
| Nuevo: `[HAL-046]` registro público del servidor de identidad | `modulos/publico/identidad.spec.ts` | Hallazgo de IT-07 sin prueba |
| Nuevo: `[HAL-047]` encabezados y flujos del servidor de identidad | `modulos/publico/identidad.spec.ts` | Hallazgo de IT-07 sin prueba |
| Nuevo: `[HAL-023]` rango de la primera carga en hora de Chile | `modulos/doctor/disponibilidad.spec.ts` | Hallazgo de IT-03 sin prueba. Va en su propio bloque para escuchar la red antes de entrar |
| Nuevo: `[HAL-031]` título de la pestaña igual a `<Encabezado> \| Medfull` | `modulos/doctor/configuracion.spec.ts` | Hallazgo de IT-04 sin prueba |
| Nuevo: `[HAL-048]` nombre accesible de los botones de fila, leído del árbol accesible | `modulos/doctor/configuracion.spec.ts` | Hallazgo de IT-07 sin prueba. Deja el árbol en el reporte |
| Máscara del nombre junto a la foto en Perfil | `modulos/doctor/configuracion.spec.ts` | La captura de IT-08 dejó visible el nombre; se tapó a mano antes de subirla |

En la primera corrida tres pruebas nuevas midieron mal y se corrigieron antes de registrar: HAL-023 entraba dos veces al calendario, HAL-031 aceptaba un título que solo empezaba igual y HAL-048 no encontraba los botones de la fila. Las tres se volvieron a correr.

## 4. Resultado de la suite

57 pruebas: **32 pasan, 17 fallan y 8 se omiten**. Las 17 fallas son hallazgos abiertos. Se omiten los riesgos aceptados (HAL-010, HAL-012, HAL-025) y las pruebas que necesitan horas agendadas: no hay ninguna en la semana actual (CP-021 detalle, HAL-017, CP-040, HAL-038, HAL-039). Detalle en `EV-IT08-SUITE-01_resultados.txt`.

Desde esta iteración, la ficha de cada hallazgo del panel v3 muestra su **prueba automática**: archivo y línea, resultado de la última corrida, lo esperado y lo obtenido (limpio de datos personales) y el comando para repetirla (`npx playwright test -g "HAL-xxx"`). Lo genera `herramientas/resumir_pruebas.py` en `03_TESTING/datos/pruebas.csv`.

## 5. Revisión HTTP (sin sesión)

Ver `EV-IT08-SEGURIDAD-01_build_encabezados_identidad.txt`.

- API: CORS sigue en `*` (HAL-034); el 401 y el http:// siguen sin nosniff ni redirección (HAL-035).
- Servidor de identidad: `/Account/Register` sigue público (HAL-046); sin HSTS ni CSP, con `X-Powered-By`, `implicit` y `password` (HAL-047). **Cambio:** ahora responde `X-Frame-Options: SAMEORIGIN` y la cookie de TempData llega vaciada.

## 6. HAL-048 se descarta

La prueba lee lo que anuncia un lector de pantalla: en Recetas y Exámenes predeterminados los tres botones de cada fila se llaman «Asociar medicamentos» o «Asociar exámenes», «Editar nombre» y «Eliminar» (`EV-IT08-ACCESIBILIDAD-01_botones_recetas_examenes.txt`). Con el mismo build que IT-07, eso no es una corrección: el hallazgo se registró mal en IT-07, donde se revisaron los atributos y el texto visible en vez del nombre accesible. Queda como **Descartado** con esa explicación.

## 7. No probado y por qué

| Hallazgos | Motivo |
|---|---|
| HAL-042, HAL-043, HAL-044, HAL-045, HAL-049 | Requieren escritura; IT-08 fue de solo lectura |
| HAL-019, HAL-038, HAL-039 | No hay horas agendadas en la semana actual |
| HAL-013 | No se revisó de dónde salen los totales de la tarjeta |
| HAL-028, HAL-029 | La evidencia del facilitador ya tiene un médico elegido y la lista de médicos queda tapada |

## 8. Panel v3

- Bloque «Prueba automática» en la ficha de cada hallazgo, con botón «Copiar comando».
- Cambios de accesibilidad del tester con Impeccable: encabezado como `header`, visor de evidencias como diálogo con foco y teclado (Enter, flechas, Esc), miniaturas activables con teclado, letra mínima de 12 px, versión móvil bajo 700 px, movimiento reducido y objetivos táctiles de 44 px. Se agrega `PRODUCT.md` (contexto de Impeccable).
- Los subestados ya no cuentan «No probado» como reprueba.
