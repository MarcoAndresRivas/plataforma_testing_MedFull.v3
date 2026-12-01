/**
 * Perfil Facilitador. Casos CP-028 a CP-031, HAL-026, HAL-028 y HAL-029 (desde IT-10).
 * El facilitador elige un médico en el panel lateral y ve su Agenda y su Disponibilidad.
 * Solo lectura: «Agregar Disponibilidad» se abre y se cancela.
 * MEDICO (variable de entorno, opcional): parte del nombre del médico a elegir; por defecto, el primero de la lista.
 */
import { test, expect, abrir, evidencia, datosPersonales, iconoBarra, type Page } from '../../fixtures';

const barra = (page: Page) => page.getByRole('complementary').first();
const panel = (page: Page) => page.getByRole('complementary').nth(1);

/** Íconos de la barra lateral del facilitador (por nombre): Dashboard, Chat, Agenda, Disponibilidad, Configuración y el menú (F). */
async function irPorBarra(page: Page, nombre: 'Dashboard' | 'Chat' | 'Agenda' | 'Disponibilidad' | 'Configuración') {
  await iconoBarra(page, nombre).click();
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
    await irPorBarra(page, 'Agenda');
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
    await irPorBarra(page, 'Disponibilidad');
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
    await irPorBarra(page, 'Configuración');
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
      ['/formularios/cuestionarios', 'Cuestionario de atención'],
      ['/formularios/recetas-predeterminadas', 'Recetas predeterminadas'],
      ['/formularios/examenes-predeterminados', 'Exámenes predeterminados'],
    ]) {
      await page.goto(ruta);
      await page.waitForTimeout(1500);
      if (await page.getByRole('main').getByRole('heading', { name: titulo }).first().isVisible()) abiertas.push(ruta);
    }
    expect(abiertas, 'Secciones del médico abiertas por el facilitador').toEqual([]);
  });

  // Desde IT-10. Antes de elegir médico, Disponibilidad decía «Selecciona un médico para ver sus pacientes»,
  // el mismo texto de la Agenda, aunque la vista muestra disponibilidad y no pacientes.
  test('[HAL-028] Disponibilidad no habla de «pacientes» antes de elegir médico', async ({ page }, info) => {
    await abrir(page, '/dashboard', '¡Bienvenido a Medfull!');
    await irPorBarra(page, 'Disponibilidad');
    await expect(page).toHaveURL(/\/calendar$/);
    await page.waitForTimeout(1500);
    const texto = (await page.getByRole('main').innerText()).replace(/\s+/g, ' ');
    await evidencia(page, info, 'facilitador', 'disponibilidad_sin_medico', tapar(page));
    expect(texto, 'Texto de Disponibilidad antes de elegir médico').not.toMatch(/ver sus pacientes/i);
  });

  // Desde IT-10. HAL-029 tiene dos partes: (1) la propia cuenta del facilitador aparece en su lista de médicos y
  // (2) el botón del médico elegido no lo anuncia a un lector de pantalla. Solo se cuentan botones y atributos;
  // nunca se registran nombres.
  test('[HAL-029] La lista de médicos no incluye al facilitador e indica cuál está elegido', async ({ page }) => {
    await abrir(page, '/dashboard', '¡Bienvenido a Medfull!');
    await irPorBarra(page, 'Agenda');
    await expect(panel(page).getByPlaceholder('Buscar médico')).toBeVisible();
    const botones = panel(page).getByRole('button').filter({ hasText: /\S/ }).filter({ hasNotText: /^\s*Buscar\s*$/ });
    await expect(botones.first()).toBeVisible();
    const propios = await botones.filter({ hasText: 'Facilitador' }).count();
    await elegirMedico(page);
    await page.waitForTimeout(800);
    const marcados = await botones.evaluateAll((bs) =>
      bs.filter((b) => ['aria-pressed', 'aria-current', 'aria-selected', 'aria-checked'].some((a) => {
        const v = b.getAttribute(a) ?? b.closest('[role="option"],[role="tab"],li')?.getAttribute(a);
        return v && v !== 'false';
      })).length,
    );
    const problemas: string[] = [];
    if (propios > 0) problemas.push(`la cuenta del facilitador aparece en la lista (${propios} botón)`);
    if (marcados !== 1) problemas.push(`botones marcados como elegidos para un lector de pantalla: ${marcados} (se espera 1)`);
    expect(problemas, 'Lista de médicos del facilitador').toEqual([]);
  });
});
