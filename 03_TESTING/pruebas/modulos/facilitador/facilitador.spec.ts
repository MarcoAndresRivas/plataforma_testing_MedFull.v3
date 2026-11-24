/**
 * Perfil Facilitador. Casos CP-028 a CP-031 y HAL-026.
 * El facilitador elige un médico en el panel lateral y ve su Agenda y su Disponibilidad.
 * Solo lectura: «Agregar Disponibilidad» se abre y se cancela.
 * MEDICO (variable de entorno, opcional): parte del nombre del médico a elegir; por defecto, el primero de la lista.
 */
import { test, expect, abrir, evidencia, datosPersonales, type Page } from '../../fixtures';

const barra = (page: Page) => page.getByRole('complementary').first();
const panel = (page: Page) => page.getByRole('complementary').nth(1);

/** Botones de la barra lateral del facilitador: 0 Chat, 1 Agenda, 2 Disponibilidad, 3 Configuración, 4 menú (F). */
async function irPorBarra(page: Page, indice: number) {
  await barra(page).getByRole('button').nth(indice).click();
}

async function elegirMedico(page: Page) {
  const medicos = panel(page)
    .getByRole('button')
    .filter({ hasText: /\S/ })
    .filter({ hasNotText: 'Facilitador' })
    .filter({ hasNotText: /^\s*Buscar\s*$/ });
  const medico = process.env.MEDICO ? medicos.filter({ hasText: process.env.MEDICO }).first() : medicos.first();
  await expect(medico).toBeVisible();
  await medico.click();
}

const tapar = (page: Page) => [...datosPersonales(page), panel(page).getByRole('button').filter({ hasText: /\S/ })];

test.describe('Facilitador', () => {
  test('CP-028 El facilitador ingresa y ve el dashboard', async ({ page }, info) => {
    await abrir(page, '/dashboard', '¡Bienvenido a Medfull!');
    await expect(page).toHaveTitle('Inicio | Medfull');
    await evidencia(page, info, 'facilitador', 'dashboard', tapar(page));
  });

  test('CP-029 Agenda: pide elegir un médico y luego muestra sus horas agendadas', async ({ page }, info) => {
    await abrir(page, '/dashboard', '¡Bienvenido a Medfull!');
    await irPorBarra(page, 1);
    await expect(page).toHaveURL(/\/agenda$/);
    await expect(panel(page).getByPlaceholder('Buscar médico')).toBeVisible();
    await elegirMedico(page);
    await expect(page.getByRole('button', { name: 'Hoy' })).toBeVisible();
    const eventos = page.locator('.sx__event');
    for (let i = 0; i < (await eventos.count()); i++) await expect(eventos.nth(i)).not.toHaveText(/\d{2}:\d{2} - \d{2}:\d{2}/);
    await evidencia(page, info, 'facilitador', 'agenda_medico', tapar(page));
  });

  test('CP-030 Disponibilidad del médico: «Agregar Disponibilidad» se abre y se cancela', async ({ page }, info) => {
    await abrir(page, '/dashboard', '¡Bienvenido a Medfull!');
    await irPorBarra(page, 2);
    await expect(page).toHaveURL(/\/calendar$/);
    await elegirMedico(page);
    await expect(page.getByRole('button', { name: 'Hoy' })).toBeVisible();
    await evidencia(page, info, 'facilitador', 'disponibilidad_medico', tapar(page));
    const hoy = new Date();
    for (let d = 1; d <= 20; d++) {
      const f = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + d);
      const celda = page.getByLabel(f.toLocaleDateString('es-CL', { day: 'numeric', month: 'long', year: 'numeric' }), { exact: true });
      if ((await celda.count()) === 1 && (await celda.locator('.sx__event').count()) === 0) {
        await celda.click();
        break;
      }
    }
    const dlg = page.getByRole('dialog', { name: 'Agregar Disponibilidad' });
    await expect(dlg).toBeVisible();
    await dlg.getByRole('combobox').first().click();
    const opciones = (await page.getByRole('option').allTextContents()).map((t) => t.trim());
    await page.keyboard.press('Escape');
    expect(opciones, 'Servicio sin opciones repetidas (HAL-016)').toEqual([...new Set(opciones)]);
    await dlg.getByRole('button', { name: 'Cancelar' }).click();
    await expect(dlg).toBeHidden();
  });

  test('CP-031 Configuración del facilitador: Información personal, Preferencias y Equipo médico', async ({ page }, info) => {
    await abrir(page, '/dashboard', '¡Bienvenido a Medfull!');
    await irPorBarra(page, 3);
    const nav = panel(page);
    for (const s of ['Información personal', 'Preferencias', 'Equipo médico'])
      await expect(nav.getByRole('link', { name: s })).toBeVisible();
    for (const s of ['Ingresos', 'Tipos de consulta', 'Precios consulta', 'Formularios de atención'])
      await expect(nav.getByRole('link', { name: s })).toHaveCount(0);
    await evidencia(page, info, 'facilitador', 'configuracion', tapar(page));
  });

  test('[HAL-026] El facilitador no puede abrir por URL las secciones exclusivas del médico', async ({ page }) => {
    const abiertas: string[] = [];
    for (const [ruta, titulo] of [
      ['/ingresos', 'Ingresos'],
      ['/consultation-types', 'Tipos de consulta'],
      ['/consultation-prices', 'Precios consulta'],
      ['/formularios/atencion', 'Formularios de atención'],
    ]) {
      await page.goto(ruta);
      await page.waitForTimeout(1500);
      if (await page.getByRole('main').getByRole('heading', { name: titulo }).first().isVisible()) abiertas.push(ruta);
    }
    expect(abiertas, 'Secciones del médico abiertas por el facilitador').toEqual([]);
  });
});
