/**
 * Módulo: Agenda (/agenda). Caso CP-021; hallazgos HAL-017 y HAL-019. Nunca se presiona Reagendar ni Cancelar hora.
 * Desde IT-11: las pruebas que necesitan horas buscan hasta 4 semanas atrás si la semana actual no tiene.
 */
import { test, expect, entrar, esperarEventos, buscarSemanaConHoras, evidencia, datosPersonales } from '../../fixtures';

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
    test.skip((await buscarSemanaConHoras(page)) < 0, 'No hay horas agendadas en la semana actual ni en las 4 anteriores');
    const hora = page.locator('.sx__event').first();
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
    test.skip((await buscarSemanaConHoras(page)) < 0, 'No hay horas agendadas en la semana actual ni en las 4 anteriores');
    const hora = page.locator('.sx__event').first();
    await hora.click();
    const panel = page.getByRole('dialog');
    await expect(panel.getByRole('heading').first()).not.toHaveText('Agendar');
    await panel.getByRole('button', { name: 'Cerrar' }).click();
  });

  // Desde IT-11. En IT-03 las horas de 04:00 y 04:15 del mismo día se dibujaban una sobre otra.
  // Comprueba que ninguna hora agendada tape a otra (cajas que se cruzan más de 2 px).
  test('[HAL-019] Las horas agendadas cercanas no se dibujan una sobre otra', async ({ page }) => {
    test.skip((await buscarSemanaConHoras(page)) < 0, 'No hay horas agendadas en la semana actual ni en las 4 anteriores');
    const cajas = await page.locator('.sx__time-grid-event').evaluateAll((es) =>
      es.map((e) => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height, t: (e.textContent ?? '').trim().slice(0, 5) }; }),
    );
    const cruces: string[] = [];
    for (let i = 0; i < cajas.length; i++)
      for (let j = i + 1; j < cajas.length; j++) {
        const a = cajas[i], b = cajas[j];
        const dx = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
        const dy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
        if (dx > 2 && dy > 2) cruces.push(`${a.t} y ${b.t}`); // solo la hora, nunca el nombre del paciente
      }
    expect(cruces, 'Horas que se tapan entre sí').toEqual([]);
  });
});
