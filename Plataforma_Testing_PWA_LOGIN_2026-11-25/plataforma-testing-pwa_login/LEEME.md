# Plataforma de testing PWA_LOGIN

`index.html` muestra el estado del testing de PWA Login Portal, incluido el **Informe Final de Testing** embebido. Al abrirse, la página arma todas las tablas, tarjetas, gráficos, contadores y el informe a partir del bloque `DATOS`, que es una copia de los datos de `datos/`.

Se abre con doble clic (`file://`) o con un servidor local. No usa `fetch` ni módulos ES, así que funciona igual en los dos casos.

## Estructura

| Archivo | Contenido | ¿Quién lo edita? |
|---|---|---|
| `index.html` | Panel, navegación e Informe Final; el informe solo tiene títulos y contenedores que se llenan al abrirlo | A mano |
| `manual.html` | Manual de uso de la plataforma | A mano |
| `registrador.html` | Registrador de una ronda: descarga los CSV de trabajo | A mano |
| `css/panel.css` | Estilos | A mano |
| `js/datos.js` | Bloque `DATOS`, copia de `datos/*.csv` | **Solo `herramientas/actualizar_panel.py`** |
| `js/informe_textos.js` | Texto editorial del informe: autor, normas, productos excluidos, metodología, herramientas, columna «Web» de la sección 9, otros elementos no probados, versión del manual, criterios de salida y pasos de liberación | A mano |
| `js/interaccion.js` | Navegación entre secciones, visor de evidencias y filtros de tablas | A mano |
| `js/calculos.js` | Reglas y estadísticas calculadas desde `DATOS`, sin acceso a la página | A mano |
| `js/render.js` | Arma tablas, tarjetas, gráficos, contadores y el informe; contiene el punto de entrada | A mano |
| `herramientas/actualizar_panel.py` | Valida los datos, copia evidencias y reescribe `js/datos.js` | — |
| `evidencias/` | Capturas y descargas, sin subcarpetas | `actualizar_panel.py` |

Los scripts se cargan en este orden: `datos.js`, `informe_textos.js`, `interaccion.js`, `calculos.js`, `render.js`.

## Actualizar el panel

1. Registra los cambios en la fuente única, `datos/` (ver `datos/LEEME.md`):
   - `iteraciones.csv`: la fila de la nueva iteración (`IT-02`…).
   - `ejecucion.csv`: una fila por cada caso ejecutado. Sus evidencias son rutas relativas a `datos` o nombres de archivo que ya estén en `evidencias/`.
   - `hallazgos.csv`: los hallazgos nuevos y los cambios de estado o de severidad.
2. Desde esta carpeta, ejecuta:

   ```bash
   python herramientas/actualizar_panel.py --revisar   # valida y muestra qué cambiaría, sin escribir
   python herramientas/actualizar_panel.py             # valida, copia las evidencias nuevas y actualiza js/datos.js
   ```

Solo reescribe `js/datos.js`: `index.html`, los estilos, el código y los textos del informe no cambian. Si cambió algo editorial (versión del manual, herramientas, normas, productos excluidos, autor), actualízalo en `js/informe_textos.js`. Fecha, entorno, cuenta, sistema y versión salen de la última fila de `iteraciones.csv`.

## Reglas de cálculo

- **Hallazgo activo**: su estado es `Abierto` o `Por confirmar`. Los `Corregido`, `Verificado` y `Descartado` no se cuentan en los resúmenes. La lista completa de hallazgos los muestra todos.
- **Última reprueba de un hallazgo** (`ultimaReprueba`): el tramo `IT-NN (dd/mm/aaaa): Resultado: texto` de `nota_estado` con la iteración más alta. Las notas sin ese formato, como «Detectado en IT-01 (…)», no cuentan. Un hallazgo sin ningún tramo figura como «Sin reprueba». La lista de hallazgos muestra la última reprueba y el historial completo; Hallazgos resume por severidad cuántos activos reprobó cada iteración y cuántos defectos activos no tienen evidencia.
- **Filtros de la lista de hallazgos**: Severidad, Módulo, Estado («Activos» = `Abierto` o `Por confirmar`) y Última reprueba comparan atributos de la fila, no su texto. Solo «Buscar hallazgo» busca en el texto. «Revisar» y «Ver detalle» de Hallazgos muestran solo los activos, igual que sus contadores.
- **Evidencias**: las imágenes se muestran como miniaturas; los demás archivos (PDF, TXT, MD…) como un enlace que los abre. El menú lateral separa «capturas» (imágenes) de «archivos» (el resto).
- **Último resultado de un caso**: el resultado de la ejecución con el número de iteración más alto. Lo usan Casos, Comportamientos y las secciones 5, 6, 11 y «Casos que fallan» del informe.
- **Semáforo por módulo**: es rojo si el módulo tiene un defecto activo `Bloqueante` o `Crítica`, amarillo si tiene uno `Normal`, verde si tiene casos y gris si no los tiene.
- **Defecto grave** (`defectosGraves`): hallazgo activo de tipo `Defecto` con severidad `Bloqueante` o `Crítica`. Decide la liberación en las secciones 5 y 11.
- **Encabezado y sección 1**: entorno, cuenta, sistema, versión y la fecha de «Iteración última evaluada» salen de la última iteración (la de número más alto). La «Fecha del informe» y el 📅 del encabezado son el día en que se abre o se imprime el informe. Los elementos con `data-texto="clave"` muestran el valor de esa clave de `INFORME_TEXTOS`.
- **Última iteración** (`movimientosUltimaIteracion`): el informe mantiene sus 11 secciones; la sección 5 muestra alcance, modo, cuenta y resumen de la última fila de `iteraciones.csv`; sus filas de `ejecucion.csv`; los hallazgos con `detectado_en` igual a esa iteración, y cada tramo «IT-NN (fecha): Resultado: texto» de esa iteración en `nota_estado`, con el resultado sin su calificador («Persiste (CP-020)» cuenta como «Persiste»). La sección 7 lista cada reprueba de esa iteración, la 10 sus «No probado» y la 11 su balance. Así, una ronda de reprueba sin casos nuevos también queda en el informe.
- **Sección 3**: los tipos y severidades de la metodología son los que aparecen en `hallazgos.csv` (severidades en orden Bloqueante, Crítica, Normal, Menor, Trivial).
- **Sección 7, ejemplos**: hasta 3 hallazgos activos por severidad, primero los de tipo `Defecto`, ordenados por ID.
- **Sección 7, calidad** (`defectosPorCaracteristica`): defectos activos (tipo `Defecto`) por característica ISO/IEC 25010 y severidad, según la columna `caracteristica_calidad` de `hallazgos.csv`. Cuenta solo la característica principal («Fiabilidad (madurez)» es «Fiabilidad»); «Usabilidad» se informa con su nombre de la versión 2023, «Capacidad de interacción». Los que no tienen valor figuran como «Sin clasificar».
- **Referencias a las normas**: la línea bajo el título de cada sección y el «Tipo de documento» de la sección 1 son editoriales (`norma` y `tipoDocumento` en `js/informe_textos.js`).
- **Sección 8, documentación**: lista los hallazgos activos de tipo `Documentación`, con su ID anterior (D-xx, DA-xx, M-xx…). El resumen cuenta todos los de ese tipo por estado.
- **Sección 9, web-móvil**: un caso es móvil si su título menciona «móvil». Cada fila muestra el último resultado y los hallazgos activos referidos en esa ejecución; el hallazgo principal es el de mayor severidad.
- **Sección 10, no probado**: productos excluidos (editorial), casos cuyo último resultado es `Fuera de alcance`, `No ejecutado` o `Bloqueado` o que no tienen ejecución, agrupados por resultado y nota, los hallazgos que la última iteración marcó «No probado», y otros elementos editoriales.
- **Sección 11, criterios de salida**:
  - *Casos del alcance ejecutados*: un caso está en el alcance salvo que su último resultado sea `Fuera de alcance`. Cumple si ninguno queda sin ejecución, `No ejecutado` o `Bloqueado`.
  - *Defectos críticos corregidos*: cumple si no hay defectos graves.
  - *Documentación actualizada*: cumple si no hay hallazgos de `Documentación` activos; si los hay, es parcial.
  - *Pruebas de regresión aprobadas* (`criterioRegresion`): sale de las repruebas de la última iteración. Cumple si todos los reprobados quedaron `Corregido` o `No se reproduce`; no cumple si alguno `Persiste` o `Reaparece` y ninguno se corrigió; si no, es parcial. Si la última iteración no reprobó hallazgos, usa el estado y la evidencia editoriales de `js/informe_textos.js`.
  - *Evidencias archivadas*: cantidad de imágenes en la lista de evidencias de `DATOS` (`archivos_evidencia`), registrada en la última actualización.
  - *Recomendación*: no liberar si hay defectos graves; liberar con condiciones si hay defectos `Normal` activos o casos con `Falla` como último resultado; si no, apto para liberar.
- **Evidencias**: se guardan en `evidencias/` con su nombre de archivo, sin subcarpetas.

Para ver la página con un servidor local: `python -m http.server` y luego abrir `http://localhost:8000`.
