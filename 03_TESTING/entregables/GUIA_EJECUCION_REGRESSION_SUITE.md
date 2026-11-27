# Guía de Ejecución — Suite de Regresión MedFull.v2

**Archivo:** `regression_suite.spec.ts`  
**Ubicación:** `03_TESTING/entregables/regression_suite.spec.ts`  
**Aplicación bajo prueba:** https://proud-river-0dbcd9e0f.5.azurestaticapps.net (Azure Static Web Apps, QA) · v1.0  
**Iteración asociada:** IT-01 (18/11/2026)  
**Estándares aplicados:** IEEE 1012, IEEE 1008, ISO/IEC/IEEE 29119-3, Ley 21.719 (Chile)

---

## 1. Propósito

Este documento explica cómo ejecutar localmente la suite de pruebas automatizada `regression_suite.spec.ts`, cómo interpretar sus resultados y cómo mantenerla en futuras iteraciones.

La suite valida funcionalmente los módulos del portal PWA Login Portal utilizando **Playwright** con selectores resilientes (`getByRole`, `getByLabel`, `getByText`) y aserciones web-first (`expect`). Está diseñada para que cualquier miembro del equipo pueda ejecutarla sin haber escrito el código original.

---

## 2. Requisitos previos

Antes de ejecutar, asegúrate de tener instalado en tu máquina:

| Herramienta | Versión recomendada | Comando de verificación |
|-------------|---------------------|-------------------------|
| Node.js | v18 o superior (LTS) | `node -v` |
| npm | Incluido con Node.js | `npm -v` |
| Playwright | Instalado en el proyecto | `npx playwright --version` |

### Si no tienes Node.js

1. Descarga el instalador LTS desde https://nodejs.org/
2. Instala y reinicia la terminal
3. Verifica con:
   ```bash
   node -v
   npm -v
   ```

---

## 3. Instalación de Playwright (solo la primera vez)

Desde una terminal de Windows (PowerShell o CMD), sitúate en la carpeta de entregables:

```bash
cd "C:/Users/ALESKADATA/OneDrive/Desktop/PROYECTOS/plataforma_testing_MedFull.v2/03_TESTING/entregables"
```

Inicializa el proyecto e instala Playwright:

```bash
npm init -y
npm install -D playwright
npx playwright install chromium
```

Esto descarga Chromium y las dependencias del sistema necesarias. Solo se ejecuta una vez.

---

## 4. Cómo ejecutar la suite

Todos los comandos se ejecutan desde la carpeta `entregables/`.

### 4.1 Ejecutar toda la suite

```bash
npx playwright test regression_suite.spec.ts
```

Resultado esperado (IT-01): **14 pasados, 1 fallado** (el título `titulo pagina` sin traducir), y los 2 casos no ejecutados no aparecen porque requieren interacción externa (correo real).

### 4.2 Ejecutar solo un módulo específico

Usa `--grep` para filtrar por el nombre del bloque `test.describe()` o por el ID del caso:

```bash
# Solo el módulo de Login
npx playwright test regression_suite.spec.ts --grep "Módulo 1"

# Solo el caso CP-006 (Dashboard)
npx playwright test regression_suite.spec.ts --grep "CP-006"

# Solo Alertas
npx playwright test regression_suite.spec.ts --grep "Módulo 4"

# Múltiples módulos a la vez
npx playwright test regression_suite.spec.ts --grep "Módulo 1|Módulo 2"
```

### 4.3 Ejecutar con depuración (modo paso a paso)

Si necesitas ver qué hace el test en cada paso:

```bash
npx playwright test regression_suite.spec.ts --debug
```

Se abre el Inspector de Playwright y pausas en cada acción para inspeccionar el DOM.

---

## 5. Cómo interpretar los resultados

### 5.1 Estados posibles en consola

| Estado | Significado | Ejemplo en este suite |
|--------|-------------|----------------------|
| ✅ `passed` | El caso cumplió su resultado esperado | CP-002: login exitoso redirige a `/dashboard` |
| ❌ `failed` | El caso no cumplió el resultado esperado | CP-018: título sigue siendo `titulo pagina` en lugar del nombre real |
| ⏭️ `skipped` | El caso está marcado para omitirse | No aplica en este archivo |

### 5.2 Ejemplo de salida de consola

```
Running 18 tests across 1 module
      14 passed
      1 failed
      ...
❌ regression_suite.spec.ts:212 › Módulo 8: Consistencia global › CP-018 › Título no muestra clave i18n sin traducir (HAL-001, HAL-005)
      Error: expect(page).toHaveTitle() ...
```

- **Módulo 8**: indica qué bloque `test.describe()` falló.
- **CP-018**: identifica el caso exacto en el CSV y en el informe de pruebas.
- **HAL-001, HAL-005**: identifica los hallazgos relacionados en `03_TESTING/datos/hallazgos.csv`.

### 5.3 Mapa rápido de módulos y casos

| Bloque `test.describe` | Casos cubiertos | Módulo de la app |
|------------------------|-----------------|------------------|
| Módulo 1: Autenticación y Acceso | CP-001 a CP-005 + credenciales inválidas + persistencia | `/auth/login` |
| Módulo 2: Navegación y Dashboard Principal | CP-006, navegación menú, elementos rotos | `/dashboard` |
| Módulo 3: Perfil y Preferencias | CP-007, CP-008, HAL-004 (trigger "F") | `/perfil`, `/perfil/preferencias` |
| Módulo 4: Equipo médico | CP-009 | `/equipo-medico` |
| Módulo 5: Ingresos | CP-010 | `/ingresos` |
| Módulo 6: Rutas exclusivas de Doctor | CP-011 a CP-014 | `/calendar`, `/consultation-types`, `/consultation-prices`, `/formularios/atencion` |
| Módulo 7: Cierre de sesión | CP-016, CP-017 | logout |
| Módulo 8: Consistencia global (título) | CP-018 | Todas las rutas |

---

## 6. Cómo ver el reporte HTML

Después de ejecutar, genera y abre el reporte interactivo:

```bash
npx playwright show-report
```

Esto abre tu navegador con un reporte donde puedes ver:
* Qué tests pasaron y cuáles fallaron
* Trazas (traces) si se configuraron
* Tiempos de ejecución

Si quieres generar el reporte automáticamente al terminar cada ejecución:

```bash
npx playwright test regression_suite.spec.ts --reporter=html
```

El reporte queda en la carpeta `playwright-report/`.

---

## 7. Cheat sheet de comandos

```bash
# Ir a la carpeta de entregables
cd "C:/Users/ALESKADATA/OneDrive/Desktop/PROYECTOS/plataforma_testing_MedFull.v2/03_TESTING/entregables"

# Instalar Playwright (primera vez)
npm init -y
npm install -D playwright
npx playwright install chromium

# Ejecutar toda la suite
npx playwright test regression_suite.spec.ts

# Ejecutar solo un módulo
npx playwright test regression_suite.spec.ts --grep "Módulo 1"

# Ejecutar solo un caso
npx playwright test regression_suite.spec.ts --grep "CP-006"

# Ejecutar con depuración paso a paso
npx playwright test regression_suite.spec.ts --debug

# Ver reporte HTML
npx playwright show-report
```

---

## 8. Qué hacer si algo falla

### Paso 1: Lee el mensaje de error

Playwright te dice exactamente qué selector no encontró o qué aserción falló. Ejemplo:

```
Error: expect(page).toHaveTitle() ...
```

### Paso 2: Verifica que el entorno QA esté disponible

```bash
curl -I https://proud-river-0dbcd9e0f.5.azurestaticapps.net/auth/login
```

Si no responde, el problema es de red o el ambiente QA está caído, no del test.

### Paso 3: Ejecuta en modo depuración

```bash
npx playwright test regression_suite.spec.ts --debug
```

El Inspector de Playwright se abre y puedes avanzar paso a paso para ver dónde se rompe.

### Paso 4: Si cambió la UI

Si el equipo de frontend cambió el texto de un botón, un label o el título de la página, actualiza el selector en el archivo `.spec.ts` y vuelve a ejecutar:

```typescript
// Antes
await page.getByRole('button', { name: 'Iniciar sesión' }).click();

// Después (si el texto cambió)
await page.getByRole('button', { name: 'Entrar' }).click();
```

---

## 9. Reglas de oro del suite (que el equipo debe respetar)

| Regla | ¿Por qué? |
|-------|-----------|
| **Nunca usar `waitForTimeout`** | Evita tests lentos y falsos positivos/negativos. Playwright espera automáticamente a que los elementos estén visibles. |
| **Selectores resilientes primero** | Usar `getByRole`, `getByLabel`, `getByText` antes que CSS selectors o IDs frágiles. Resisten cambios de diseño. |
| **Una sesión por test** | Cada test hace su propio login. No hay estado compartido; los tests son independientes del orden de ejecución. |
| **Credenciales de prueba, no reales** | Cumple Ley 21.719 (Chile). No hay datos personales reales en el repositorio. |
| **Comentarios con IDs de caso y hallazgo** | Conecta la automatización con los CSV (`03_TESTING/datos/`) y el informe de pruebas (`IT-01_...md`). |

---

## 10. Cómo agregar un nuevo módulo en la siguiente iteración

Supongamos que en IT-02 se agrega la ruta `/notificaciones`:

1. **Edita `03_TESTING/datos/casos.csv`**: agrega el caso `CP-019`.
2. **Ejecuta el caso manualmente** y anota el resultado en `03_TESTING/datos/ejecucion.csv`.
3. **Si hay un hallazgo nuevo**, agrégalo en `hallazgos.csv` (HAL-006 en adelante).
4. **En `regression_suite.spec.ts`**, agrega un nuevo bloque:

```typescript
test.describe('Módulo 9: Notificaciones', () => {
  test('CP-019 — Notificaciones carga correctamente', async ({ page }) => {
    await loginFacilitador(page);
    await page.getByRole('link', { name: 'Notificaciones' }).click();
    await expect(page).toHaveURL(`${BASE_URL}/notificaciones`);
    await expect(page.getByText(/Notificaciones/i)).toBeVisible();
  });
});
```

5. **Ejecuta**:

```bash
npx playwright test regression_suite.spec.ts --grep "Módulo 9"
```

6. **Confirma que pasa** y archiva la evidencia correspondiente.

---

## 11. Archivos relacionados

| Archivo | Propósito |
|---------|-----------|
| `regression_suite.spec.ts` | Suite de pruebas automatizada |
| `03_TESTING/datos/casos.csv` | Catálogo de casos (CP-001 a CP-018) |
| `03_TESTING/datos/ejecucion.csv` | Resultados de ejecución por caso |
| `03_TESTING/datos/hallazgos.csv` | Registro de hallazgos (HAL-001 a HAL-005) |
| `03_TESTING/iteraciones/IT-01_2026-11-18_recorrido_rutas_pwa.md` | Informe de la iteración IT-01 |
| `03_TESTING/modulos/` | Scripts modulares de prueba en Python |
| `plataforma_testing_MedFull.v2/index.html` | Panel HTML de testing (abrir con doble clic) |

---

## 12. Preguntas frecuentes

**¿Necesito instalar un servidor local?**  
No. La suite prueba contra el entorno QA en Azure (`https://proud-river-0dbcd9e0f.5.azurestaticapps.net`).

**¿Puedo ejecutar solo un caso específico?**  
Sí, usa `--grep "CP-006"` o el nombre exacto del `test()`.

**¿El archivo se actualiza solo?**  
No. Si cambian las rutas o los textos de la aplicación, alguien debe editar manualmente `regression_suite.spec.ts` para actualizar los selectores y las aserciones.

**¿Dónde están los datos de entrada?**  
En `03_TESTING/datos/` (CSV con separador `;` y UTF-8 BOM). Son la fuente de verdad; `js/datos.js` del panel HTML se genera desde ellos con `actualizar_panel.py`.

---

*Fin de la guía. Para dudas sobre el contenido de los casos o los hallazgos, consulta el informe IT-01 en `03_TESTING/iteraciones/`.*
