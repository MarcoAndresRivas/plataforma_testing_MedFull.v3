# IT-10 — Revisión de las correcciones informadas por el desarrollador (build index-CWtV5LlP)

| Campo | Valor |
|---|---|
| Fecha | 2026-12-01, 09:12 a 10:50 (hora de Chile) |
| Aplicación | https://proud-river-0dbcd9e0f.5.azurestaticapps.net (Azure Static Web Apps, QA) |
| Versión | build `index-CWtV5LlP`, publicado el 01/12/2026 a las 10:09 (hora de Chile). Reemplaza a `index-C8kCgWpM` (26/11), revisado en IT-08 e IT-09 |
| Perfiles | Doctor y Facilitador (cuentas de prueba). Los inicios de sesión los hizo el tester |
| Modo | Lectura y escritura. Escrituras con datos «PRUEBA QA IT-11» (marca usada antes de renumerar la iteración), borradas o restauradas en la misma prueba. El navegador cortaba cualquier escritura a `dsaludprod.azure-api.net/medfull/v2` (producción): 0 intentos |
| Herramientas | Suite de Playwright Test (57 pruebas), revisión del código publicado (bundle y 34 archivos diferidos) y Playwright MCP para escrituras y HTTP |

## 1. Por qué

A las 10:04 el desarrollador informó como corregidos HAL-028, 031, 036, 038, 039, 040, 043, 044, 045 y 048. A esa hora seguía publicado un build intermedio (`index-Cs20SF_c`, 08:51) cuyo único cambio visible era la clave de reCAPTCHA. A las 10:09 se publicó `index-CWtV5LlP` y se revisó todo de nuevo, con énfasis en esa lista.

> Esta iteración se registró primero como IT-11. La revisión del build de las 08:51 había quedado como IT-10, pero no traía cambios relevantes y, a pedido del tester, se eliminó y esta pasó a ser la IT-10 (01/12/2026). Lo útil de esa revisión (el ajuste de la prueba de HAL-036 y la máscara de Información personal) quedó incluido aquí.

## 2. Resultado de la lista del desarrollador

| Hallazgo | Informado | Resultado | Qué se vio |
|---|---|---|---|
| HAL-043 | Corregido | **Corregido** | Teleconsulta se guarda sin institución (POST 200). Bloque de prueba borrado |
| HAL-044 | Corregido | **Corregido** | Ahora dice «Configura los precios de consulta antes de agregar disponibilidad.» |
| HAL-040 | Corregido | **Corregido** | Prueba CP-042 pasa; queda 1 `console.log` en el código (antes 7) |
| HAL-045 | Corregido | Cambio parcial | Al **agregar** ya rechaza el término anterior al inicio. Al **editar** sigue el PATCH 204 con aviso de éxito y sin cambios |
| HAL-031 | Corregido | Cambio parcial | Tipos de consulta ya coincide. Precios: pestaña «Precios de consulta» y encabezado «Precios consulta» |
| HAL-038 | Corregido | **Corregido** | Con una hora de la semana anterior (26/11): «Ver ficha clínica» abre en la misma pestaña y la ficha carga |
| HAL-039 | Corregido | Persiste | Al abrir la ficha, `Forms/Type/5/User/{id}/Default` sigue respondiendo 404 y la consola muestra el `AxiosError`; no hay aviso en pantalla |
| HAL-036 | Corregido | Cambio parcial | Ya tiene clave de reCAPTCHA y no muestra el aviso de error al abrir, pero el widget dice que el dominio no es válido para la clave |
| HAL-028 | Corregido | Persiste | Con el facilitador, antes de elegir médico, Disponibilidad sigue diciendo «Selecciona un médico para ver sus pacientes.» (prueba nueva `[HAL-028]`) |
| HAL-048 | Corregido | — | Ya estaba Descartado desde IT-08 (se registró mal en IT-07) |

Además se corrigieron dos que no estaban en la lista:

- **HAL-023:** la primera carga de Disponibilidad pide el rango desde la medianoche de Chile (`2026-11-30T03:00:00.000Z`) y ahora aparece el bloque del lunes de madrugada que antes quedaba fuera.
- **HAL-019:** en la semana del 23/11 las horas de 04:00 y 04:15 del mismo día ya no se tapan (prueba nueva `[HAL-019]`).

Y apareció uno nuevo al comprobar HAL-038:

- **HAL-050 (Menor):** entrando a la ficha con el enlace de la Agenda, el título de la pestaña pasa a ser «<nombre completo del paciente> - Ficha clínica | Medfull». Queda en el historial y se ve al compartir pantalla. En IT-06 el título era solo «Ficha clínica | Medfull». Detalle sin el nombre en `EV-IT10-FICHA-02_titulo_con_paciente.txt`.

## 3. Resumen

| Resultado | Cantidad | Hallazgos |
|---|---|---|
| Corregido (pasa a Verificado) | 6 | HAL-019, HAL-023, HAL-038, HAL-040, HAL-043 y HAL-044 |
| Cambio parcial | 3 | HAL-031, HAL-036 y HAL-045 |
| Persiste | 21 | HAL-011, 013, 014, 018, 020, 022, 024, 026, 028, 029, 032, 033, 034, 035, 037, 039, 041, 042, 046, 047 y 049 |
| Nuevo | 1 | HAL-050 |

Todos los activos se reprobaron en esta iteración; ninguno quedó sin probar.

**Verificados, descartados y aceptados (regresión).** También se repasaron los que ya no están activos:

| Hallazgos | Resultado |
|---|---|
| HAL-001, 005, 006, 007, 008, 009, 015, 016, 017, 021, 027 y 030 | Siguen corregidos (suite y revisión manual) |
| HAL-048 | Sigue sin reproducirse (prueba `[HAL-048]` pasa) |
| HAL-004, 010, 012 y 025 | Siguen igual que cuando el equipo los aceptó: inicial «F» del facilitador, credenciales precargadas en el login (valores no copiados), Chat sin servicio y rutas antiguas en blanco |

Quedan **25 hallazgos activos** (antes 30). Ninguno es Bloqueante ni Crítico. **Seguridad: solo cambió HAL-036, a medias.** Siguen abiertos HAL-032, 033, 034, 035, 036, 037, 041, 042, 046 y 047; el servidor de identidad, la API y los encabezados del sitio responden igual que en IT-08.

## 4. Pruebas con escritura

Detalle de las 12 peticiones en `EV-IT10-ESCRITURAS-01_registro.txt`. Estado final verificado: sin bloques el 09/12 ni el 10/12, sin formularios ni grupos «PRUEBA QA», `CreatedAt` y la preferencia de sonido con sus valores originales.

Observaciones nuevas (no se registran como hallazgos): los selectores de hora ahora van cada 15 minutos, y al reabrir «Agregar Disponibilidad» quedan precargadas las horas de la vez anterior aunque se haya cancelado.

## 5. Resultado de la suite

57 pruebas: **34 pasan, 15 fallan y 8 se omiten** (IT-08: 32, 17 y 8). Pasan ahora `[HAL-023]` y `CP-042 [HAL-040]`; `[HAL-036]` falla con la comprobación del widget agregada en esta iteración (antes daba un falso «pasa»), y `[HAL-031]` falla solo por Precios. La captura de Información personal salió tapada con la máscara corregida en esta iteración. Detalle en `EV-IT10-SUITE-01_resultados.txt`.

La suite no cubre las escrituras (es de solo lectura): HAL-043, HAL-044 y HAL-045 se comprobaron a mano (sección 4).

**Re-corrida de Agenda, Ficha clínica y Facilitador (10:43).** Con las pruebas ajustadas: 11 pasan y 3 fallan (HAL-026, HAL-028 y HAL-039). Pasan CP-021 detalle, HAL-017, HAL-019, CP-040 y HAL-038. La prueba `[HAL-050]` pasó en esa corrida sin razón (abría la dirección directo y el nombre solo aparece entrando con el enlace); se corrigió para hacer clic y en la corrida de las 10:49 falla.

## 6. Scripts actualizados

| Cambio | Archivo | Motivo |
|---|---|---|
| `[HAL-036]` también revisa el texto dentro del widget de reCAPTCHA | `modulos/publico/seguridad.spec.ts` | El widget se dibuja aunque la clave no admita el dominio; la prueba daba un falso «pasa» |
| Máscara de la cabecera de Información personal (foto y nombre juntos) | `modulos/doctor/configuracion.spec.ts` | Una captura volvió a dejar visible el nombre de la cuenta, como en IT-08; se ubicó la estructura real en el ambiente y se corrigió |
| `buscarSemanaConHoras`: si la semana actual no tiene horas, retrocede hasta 4 semanas | `fixtures.ts` | Las pruebas de detalle de hora y ficha clínica se omitían cada vez que la semana estaba vacía |
| Las pruebas de Agenda y Ficha clínica usan esa búsqueda; `[HAL-038]` además hace clic y comprueba que no se abre otra pestaña | `modulos/doctor/agenda.spec.ts`, `modulos/doctor/ficha_clinica.spec.ts` | Probar HAL-017, HAL-038 y HAL-039 sin depender de la semana |
| Nueva `[HAL-019]`: ninguna hora agendada tapa a otra | `modulos/doctor/agenda.spec.ts` | Hallazgo de IT-03 sin prueba |
| Nueva `[HAL-028]`: Disponibilidad del facilitador antes de elegir médico | `modulos/facilitador/facilitador.spec.ts` | Hallazgo de IT-04 sin prueba; las capturas siempre tenían un médico elegido |
| Nueva `[HAL-029]`: la lista de médicos no incluye al facilitador y marca al elegido para un lector de pantalla | `modulos/facilitador/facilitador.spec.ts` | Hallazgo de IT-04 sin prueba; solo cuenta botones y atributos, nunca nombres |
| Nueva `[HAL-050]` y CP-040 acepta el título con prefijo | `modulos/doctor/ficha_clinica.spec.ts` | Hallazgo nuevo. El mensaje de error nunca muestra el título, para no guardar el nombre del paciente |

## 7. No probado y por qué

| Hallazgos | Motivo |
|---|---|
| — | Ninguno. HAL-029, que en IT-08 quedó sin probar porque la lista de médicos sale tapada en las capturas, se probó con una prueba que solo cuenta botones |

La semana actual no tiene horas agendadas. HAL-019, HAL-038 y HAL-039 se probaron con horas de la semana del 23/11, sin crear horas nuevas.

## 8. Para el desarrollador

1. **HAL-045:** aplicar en «Editar disponibilidad» la misma validación que ya tiene «Agregar» (y que el backend no responda 204 sin cambios).
2. **HAL-031:** dejar igual la pestaña y el encabezado de Precios («Precios de consulta» en ambos, o «Precios consulta» en ambos).
3. **HAL-028:** el cambio no está en el build publicado; en Disponibilidad el facilitador sigue viendo el texto de pacientes.
4. **HAL-036:** falta autorizar `proud-river-0dbcd9e0f.5.azurestaticapps.net` en la clave de reCAPTCHA.
5. **HAL-039:** manejar el 404 de `Forms/Type/5/User/{id}/Default` (el paciente no tiene cuestionario predeterminado) sin dejar el error en la consola.
6. **HAL-050 (nuevo):** dejar el título de la ficha como «Ficha clínica | Medfull».

## 9. Corrección del registro

Las notas de esta iteración se escribieron al principio como «IT-10 (01/12/2026, build index-CWtV5LlP): …». El panel y `HALLAZGOS_ABIERTOS.md` solo reconocían «IT-10 (01/12/2026): …», así que mostraban la IT-08 como «última reprueba» aunque los hallazgos sí se habían reprobado. Se corrigieron las 31 notas, el panel y la lista para el desarrollador ahora aceptan ambos formatos, y `actualizar_panel.py` rechaza una nota con texto extra en la fecha para que no vuelva a pasar sin aviso.
