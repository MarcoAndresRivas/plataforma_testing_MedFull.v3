# Para el equipo de desarrollo

Esta carpeta reúne lo que necesita quien corrige los hallazgos del testing de MedFull.v2.

| Archivo | Para qué |
|---|---|
| `HALLAZGOS_ABIERTOS.md` | Lista de lo que hay que corregir, agrupada por quién corrige (Servidor de identidad, Backend, Infraestructura, Frontend) y ordenada por severidad. Cada hallazgo trae qué se observó, por qué importa, qué hacer, sus evidencias y el comando para repetir su prueba automática. Se regenera en cada iteración |
| `GUIA_SEGURIDAD_DESARROLLO.md` | Controles de seguridad que el testing revisa (sesión, encabezados, CORS, roles, datos personales) |

El detalle completo, con capturas e historial de cada hallazgo, está en el panel: abre `index.html` en la carpeta raíz y entra a **Hallazgos**. Cada ficha tiene el bloque «Prueba automática» con un botón para copiar el comando.

## Comprobar un arreglo

1. Instala lo necesario una vez (PowerShell, en la carpeta `03_TESTING\pruebas`):
   ```powershell
   npm run instalar
   ```
2. Ingresa una vez con la cuenta de prueba (la pide el responsable del testing; no se guarda en el repositorio):
   ```powershell
   npm run login
   ```
3. Corre la prueba del hallazgo que corregiste, en la misma carpeta:
   ```powershell
   npx playwright test -g "HAL-031"
   ```
   **Pasa** = la comprobación ya no detecta el problema. **Falla** = el problema sigue; el mensaje dice qué se esperaba y qué se obtuvo.

Las pruebas son de solo lectura: fallan si intentan escribir en Medfull. Las escrituras se prueban a mano en las iteraciones, con datos «PRUEBA QA».

## Avisar que algo quedó corregido

Indica al responsable del testing **qué hallazgos** corregiste y **en qué despliegue** (el nombre del archivo `assets/index-….js` del frontend, o la fecha de publicación del backend). La siguiente iteración los reprueba primero y los registra como verificados o, si siguen, como persistentes.

## Datos sensibles

No compartas capturas, registros ni mensajes con contraseñas, tokens, RUT, nombres o correos de personas (Ley 21.719). Las evidencias del testing ya vienen tapadas o con `[REDACTADO]`.
