# Datos de testing — fuente única (PWA_LOGIN)

Estos archivos son la **única fuente** de los informes y del panel de testing. La estructura sigue ISO/IEC/IEEE 29119-3 (documentación de pruebas): plan, casos, ejecución, hallazgos (incidentes) e informes de cierre.

## Formato

- CSV con separador **punto y coma (`;`)** y codificación UTF-8 con BOM: se abre con doble clic en Excel (configuración regional de Chile) sin romper columnas ni tildes.
- Una fila por registro. Varios valores en una celda se separan con coma y espacio: `3.2.1, 3.2.2`.
- Texto largo en una sola celda; los saltos de línea se permiten dentro de comillas.
- **Prohibido** escribir credenciales, RUT, nombres o correos de personas reales (Ley 21.719). Usar `[REDACTADO]` o un dato de prueba.
- Los IDs **nunca se reutilizan ni se borran**. Un registro que deja de aplicar cambia de estado (`Descartado`) y explica el motivo.

## `iteraciones.csv` — una fila por ronda de pruebas

| Columna | Contenido |
|---|---|
| `id` | `IT-01`, `IT-02`… en orden cronológico |
| `fecha` | `AAAA-MM-DD` (inicio de la ronda) |
| `sistema` | `PWA Login Portal` |
| `version` | Versión del software probado, por ejemplo `v1.0` |
| `ambiente` | `Azure Static Web Apps (QA)` |
| `cuenta` | Rol o tipo de cuenta usada (nunca credenciales) |
| `alcance` | Módulos o rutas cubiertas |
| `modo` | `Lectura`, `Escritura` o `Lectura y escritura` |
| `informe_original` | Ruta del informe del que se extrajo la iteración |
| `resumen` | Una o dos frases con el resultado |

## `casos.csv` — catálogo de casos de prueba

| Columna | Contenido |
|---|---|
| `id` | `CP-001`… (asignado por el script al importar; luego fijo) |
| `titulo` | Qué se prueba, en una frase |
| `sistema` | `PWA Login Portal` |
| `modulo` | Nombre del módulo, por ejemplo `Login`, `Dashboard` |
| `seccion_manual` | Sección o secciones del manual que son la base de prueba |
| `tipo` | `L` lectura, `E` escritura, `X` efecto externo |
| `precondiciones` | Estado necesario antes de empezar |
| `pasos` | Pasos numerados en el texto: `1) … 2) …` |
| `resultado_esperado` | Lo que se espera que ocurra |
| `id_anterior` | IDs que tenía en informes antiguos |

## `ejecucion.csv` — una fila por caso ejecutado en una iteración

| Columna | Contenido |
|---|---|
| `iteracion` | `IT-01` |
| `caso` | `CP-001` |
| `resultado` | `Pasa`, `Pasa con observaciones`, `Parcial`, `Falla`, `Bloqueado`, `No ejecutado` o `Fuera de alcance` |
| `hallazgos` | Hallazgos que salieron de este caso: `HAL-001, HAL-002` |
| `evidencias` | Archivos de evidencia, ruta relativa a `datos`: `../../evidencias/EV-IT01-…` |
| `nota` | Observación breve |

## `hallazgos.csv` — registro único de hallazgos (reporte de incidentes)

| Columna | Contenido |
|---|---|
| `id` | `HAL-001`… (asignado por el script al importar; luego fijo) |
| `titulo` | El problema en una frase |
| `descripcion` | Detalle: qué pasa, dónde y cómo reproducirlo |
| `tipo` | `Defecto`, `Documentación` u `Observación` |
| `severidad` | `Bloqueante`, `Crítica`, `Normal`, `Menor` o `Trivial` |
| `prioridad` | `Alta`, `Media`, `Baja`; vacía = sin asignar |
| `estado` | `Abierto`, `Por confirmar`, `Corregido`, `Verificado` o `Descartado` |
| `nota_estado` | Motivo del estado (obligatorio si es `Descartado` o `Corregido`) |
| `sistema` | `PWA Login Portal` |
| `modulo` | Nombre del módulo |
| `seccion_manual` | Sección del manual afectada |
| `accion_sugerida` | Qué corregir |
| `caracteristica_calidad` | Característica ISO/IEC 25010 (si aplica) |
| `detectado_en` | Iteración: `IT-01` |
| `casos` | Casos relacionados: `CP-001` |
| `evidencias` | Archivos de evidencia |
| `id_anterior` | IDs que tenía en informes antiguos |

## Archivos generados (no editar a mano)

Ninguno en esta iteración. Los CSV se editan directamente desde IT-02 en adelante.
