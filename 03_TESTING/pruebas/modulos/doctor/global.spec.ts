/** Módulo: consistencia global. Casos CP-018 y CP-027. */
import { test, expect, abrir, entrar } from '../../fixtures';

const RUTAS: [string, string][] = [
  ['/dashboard', 'Inicio'], ['/chat', 'Chat'], ['/agenda', 'Agenda'], ['/calendar', 'Calendario'],
  ['/documents', 'Documentos'], ['/alerts', 'Alertas'], ['/perfil', 'Perfil'], ['/perfil/preferencias', 'Preferencias'],
  ['/ingresos', 'Ingresos'], ['/equipo-medico', 'Equipo médico'], ['/formularios/atencion', 'Formularios de atención'],
];

test.describe('Global', () => {
  test('CP-018 Cada ruta muestra el título «<Sección> | Medfull»', async ({ page }) => {
    for (const [ruta, seccion] of RUTAS) {
      await abrir(page, ruta);
      await expect(page, `Título en ${ruta}`).toHaveTitle(`${seccion} | Medfull`);
    }
  });

  test('CP-027 [HAL-011] El frontend usa un solo backend de Medfull', async ({ page, red }) => {
    await entrar(page, '/agenda', 'Agenda'); // pasa por el Dashboard y carga el panel de la Agenda
    const backends = new Set(
      red.peticiones.map((p) => p.url.match(/azure-api\.net\/(medfull[^/]*)\//)?.[1]).filter(Boolean),
    );
    expect([...backends], 'Backends de Medfull usados en la misma sesión').toHaveLength(1);
  });

  test('[HAL-021] Los botones de la barra lateral tienen nombre accesible', async ({ page }) => {
    await abrir(page, '/dashboard', '¡Bienvenido a Medfull!');
    const botones = page.getByRole('complementary').first().getByRole('button');
    const n = await botones.count();
    const sinNombre: number[] = [];
    for (let i = 0; i < n; i++) {
      const b = botones.nth(i);
      const nombre = ((await b.getAttribute('aria-label')) ?? (await b.getAttribute('title')) ?? (await b.innerText())).trim();
      if (!nombre && (await b.locator('img[alt]').count()) === 0) sinNombre.push(i + 1);
    }
    expect(sinNombre, `Botones sin nombre (posición): ${sinNombre.join(', ')}`).toEqual([]);
  });

  test('[HAL-025] Las rutas antiguas /documentos y /alertas redirigen o informan', async ({ page }) => {
    test.skip(true, 'HAL-025: aceptado por el equipo (25/11/2026); las rutas vigentes son /documents y /alerts.');
    for (const r of ['/documentos', '/alertas']) {
      await page.goto(r);
      await page.waitForTimeout(1500);
      const titulo = page.getByRole('main').getByRole('heading').first();
      await expect(titulo, `${r} queda en blanco`).toBeVisible({ timeout: 3000 });
    }
  });

  test('[HAL-024] Equipo médico no se pide con size=99999999', async ({ page, red }) => {
    await entrar(page, '/calendar', 'Calendario');
    expect(red.peticiones.filter((p) => p.url.includes('size=99999999')).map((p) => p.url)).toEqual([]);
  });
});
