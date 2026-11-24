/** Módulo: Agenda (/agenda). Caso CP-021. Nunca se presiona Reagendar ni Cancelar hora. */
import { test, expect, entrar, esperarEventos, evidencia, datosPersonales } from '../../fixtures';

test.describe('Agenda', () => {
  test.beforeEach(async ({ page }) => {
    await entrar(page, '/agenda', 'Agenda');
    await esperarEventos(page);
  });

  test('CP-021 La Agenda muestra solo horas agendadas (sin bloques de disponibilidad)', async ({ page }, info) => {
    await expect(page.getByText('Pacientes hoy')).toBeVisible();
    await expect(page.getByPlaceholder('Buscar ficha clínica')).toBeVisible();
    const eventos = page.locator('.sx__event');
    const n = await eventos.count();
    for (let i = 0; i < n; i++) await expect(eventos.nth(i)).not.toHaveText(/\d{2}:\d{2} - \d{2}:\d{2}/);
    await evidencia(page, info, 'agenda', 'horas_agendadas', datosPersonales(page));
  });

  test('CP-021 El detalle de una hora muestra médico, bloque, paciente y acciones', async ({ page }, info) => {
    const hora = page.locator('.sx__event').first();
    test.skip((await hora.count()) === 0, 'No hay horas agendadas en la semana actual');
    await hora.click();
    const panel = page.getByRole('dialog');
    await expect(panel).toBeVisible();
    for (const t of ['Médico', 'Bloque', 'Paciente']) await expect(panel.getByText(t, { exact: true })).toBeVisible();
    await expect(panel.getByRole('button', { name: 'Reagendar' })).toBeVisible();
    await expect(panel.getByRole('button', { name: 'Cancelar hora' })).toBeVisible();
    await evidencia(page, info, 'agenda', 'detalle_hora', datosPersonales(page));
    await panel.getByRole('button', { name: 'Cerrar' }).click();
    await expect(panel).toBeHidden();
  });

  test('[HAL-017] El panel de una hora existente no se titula «Agendar»', async ({ page }) => {
    const hora = page.locator('.sx__event').first();
    test.skip((await hora.count()) === 0, 'No hay horas agendadas en la semana actual');
    await hora.click();
    const panel = page.getByRole('dialog');
    await expect(panel.getByRole('heading').first()).not.toHaveText('Agendar');
    await panel.getByRole('button', { name: 'Cerrar' }).click();
  });
});
