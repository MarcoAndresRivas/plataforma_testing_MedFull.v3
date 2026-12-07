# Pruebas automáticas — MedFull.v2 (Medfull Profesionales en proud-river)

Suite de **Playwright Test** que recorre la aplicación módulo por módulo y comprueba de verdad lo que muestra:
abre cada pantalla, revisa títulos, campos y diálogos, mira la red y toma capturas.
Reemplaza a los scripts de Python de `03_TESTING/modulos_py_obsoleto/`, que tenían los resultados escritos de antemano.

**Solo lectura.** Las pruebas abren y cancelan diálogos; nunca presionan Guardar, Eliminar, Reagendar ni Cancelar hora.
Si una prueba llegara a enviar un POST, PUT, PATCH o DELETE a Medfull (sitio, API o identidad), falla con el mensaje «debe ser solo lectura».
Las pruebas de seguridad solo hacen GET y OPTIONS sin token y nunca envían el formulario de Recuperar contraseña.

## Instalación (una vez)

En **PowerShell**, en la carpeta `C:\Users\ALESKADATA\OneDrive\Desktop\PROYECTOS\plataforma_testing_MedFull.v3\03_TESTING\pruebas`:

```powershell
cd "C:\Users\ALESKADATA\OneDrive\Desktop\PROYECTOS\plataforma_testing_MedFull.v3\03_TESTING\pruebas"
npm run instalar
```

Requiere Node.js 18 o superior (ya está instalado: `node -v`).

## Guardar las sesiones (cada 24 horas)

```powershell
npm run login               # cuenta de prueba del médico
npm run login:facilitador   # cuenta de prueba del facilitador
```

Se abre un navegador en el login: **ingresa tú** con la cuenta indicada. Si el formulario viene relleno, bórralo y escribe
la cuenta correcta. El script no escribe ni lee la contraseña; cuando sales del login copia la sesión a
`.auth\doctor.json` o `.auth\facilitador.json` (fuera de git) y se cierra. La sesión dura 24 horas.
Si falta la sesión de un perfil, sus pruebas se saltan («skipped») con el aviso de qué comando correr.

## Ejecutar

| Qué | Comando (misma carpeta) |
|---|---|
| Todo (login, médico y facilitador) | `npm test` |
| Solo médico (incluye login) | `npm run test:doctor` |
| Solo facilitador | `npm run test:facilitador` |
| Un módulo | `npx playwright test modulos/doctor/disponibilidad.spec.ts` |
| Viendo el navegador | `npm run test:ver` |
| Ver el reporte HTML | `npm run reporte` |
| Guardar evidencias de una iteración | `$env:ITERACION="IT-04"; npm test` |

Con `ITERACION` definida, las capturas se guardan en `03_TESTING\evidencias\EV-IT04-<MODULO>-NN_<descripcion>.png`,
con nombres, RUT, correos y campos del login **tapados** automáticamente.
Los resultados quedan en `resultados\resultados.json` y el reporte en `reporte\index.html`.

## Módulos

| Proyecto | Archivo | Casos |
|---|---|---|
| publico | `modulos/publico/login.spec.ts` | CP-001, CP-005, HAL-010 |
| publico | `modulos/publico/seguridad.spec.ts` | CP-033, CP-035, HAL-032, HAL-034 a HAL-037 (guía de seguridad, sin sesión). HAL-052 (connect-src de la CSP frente a los servicios configurados en el bundle) desde IT-13 |
| publico | `modulos/publico/identidad.spec.ts` | HAL-041 (secreto en el bundle: solo dice si está, nunca el valor), HAL-046, HAL-047 (servidor de identidad, solo GET). Desde IT-08. HAL-051 (configuración de Sentry en el bundle) desde IT-12 |
| doctor | `modulos/doctor/dashboard.spec.ts` | CP-006, HAL-014 |
| doctor | `modulos/doctor/disponibilidad.spec.ts` | CP-011, CP-019, CP-020, HAL-015, HAL-016, HAL-023 (desde IT-08), HAL-018 (escala de la vista Semana, desde IT-12) |
| doctor | `modulos/doctor/agenda.spec.ts` | CP-021, HAL-017, HAL-019 (desde IT-10). Si la semana actual no tiene horas, busca hasta 4 semanas atrás |
| doctor | `modulos/doctor/chat.spec.ts` | CP-022, HAL-012 |
| doctor | `modulos/doctor/documentos_alertas.spec.ts` | CP-023, HAL-020 |
| doctor | `modulos/doctor/configuracion.spec.ts` | CP-007 a CP-010, CP-012 a CP-014, CP-024 a CP-026, HAL-031 y HAL-048 (desde IT-08) |
| doctor | `modulos/doctor/global.spec.ts` | CP-018 (incluye Cuestionarios, Recetas y Exámenes predeterminados), CP-027, CP-042, HAL-011, HAL-021, HAL-024, HAL-025, HAL-040 |
| doctor | `modulos/doctor/ficha_clinica.spec.ts` | CP-040, HAL-038, HAL-039, HAL-050 (Agenda → «Ver datos del paciente» → «Ver ficha clínica»; busca horas hasta 4 semanas atrás; la captura tapa toda la ficha y los mensajes nunca muestran el título con el nombre del paciente). Desde IT-12, HAL-039 tolera el 404 ya capturado de Forms/Type/.../Default y falla si queda un AxiosError sin capturar |
| doctor | `modulos/doctor/sesion.spec.ts` | CP-038, HAL-033 (solo informa nombres de campos, nunca valores) |
| facilitador | `modulos/facilitador/facilitador.spec.ts` | CP-028 a CP-031, HAL-026 (incluye Cuestionarios, Recetas y Exámenes predeterminados), HAL-028 y HAL-029 (desde IT-10) |

Las pruebas que empiezan con **[HAL-xxx]** comprueban el comportamiento correcto de un hallazgo abierto:
**fallan mientras el hallazgo siga abierto** y pasan cuando el desarrollador lo corrige. Así sirven de regresión.

Las pruebas de hallazgos **aceptados por el equipo sin corregir** se saltan («skipped») con el motivo:
HAL-010 (credenciales precargadas en QA), HAL-012 (Chat no disponible en QA) y HAL-025 (rutas antiguas).
Antes de pasar a producción, revisar esos `test.skip` en `login.spec.ts`, `chat.spec.ts` y `global.spec.ts`.

## Mantenimiento

- Si cambia una pantalla, se edita solo su archivo en `modulos/`.
- Las utilidades comunes (sesión, red, evidencias, datos a tapar) están en `fixtures.ts`.
- Los textos y selectores se tomaron del ambiente el 24/11/2026 (builds `index-Cot4xKhX` e `index-DfBozQDX`); las pruebas de seguridad, el 27/11/2026 (build `index-C8kCgWpM`).
- `HSTS_MINIMO` en `seguridad.spec.ts` es la duración de HSTS vigente en IT-05 (126 días); cámbiala por la que acuerde el equipo.
- Cuando se corrija HAL-033 (sesión fuera del alcance de scripts), `login.mjs` y `fixtures.ts` tendrán que guardar e inyectar la sesión con el mecanismo nuevo.
- Variable opcional `MEDICO`: parte del nombre del médico que elige el facilitador (por defecto, el primero de la lista).
- Casos no automatizados: CP-004 (envía correo real), CP-015 (menú de usuario),
  CP-016 y CP-017 (cerrar sesión invalidaría la sesión guardada) y CP-041 (Atención médica, `/mc/:id`: es la teleconsulta,
  activa cámara y micrófono y podría iniciar una atención real; requiere una hora de prueba acordada con el equipo).
- Revisión del 27/11/2026 (IT-06, build `index-C8kCgWpM`): se recorrieron todas las rutas del router de la app y se
  agregaron las que faltaban. La Ficha clínica no se abre como facilitador (sería pedir datos de salud con el token de otro rol: control SEG-1.2, pendiente de autorización).
