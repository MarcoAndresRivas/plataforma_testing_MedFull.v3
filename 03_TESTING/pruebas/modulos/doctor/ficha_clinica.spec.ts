/**
 * Módulo: Ficha clínica (/ficha-clinica/:id), desde la Agenda. Caso CP-040; hallazgos HAL-038 y HAL-039.
 * Se llega como el usuario: Agenda → hora → «Ver datos del paciente» → «Ver ficha clínica».
 * Solo lectura. La ficha tiene datos de salud: la captura tapa todo el contenido principal
 * y las pruebas nunca registran ids ni datos del paciente.
 */
import { test, expect, entrar, esperarEventos, evidencia, datosPersonales, type Page } from '../../fixtures';

/** Abre el panel «Ver datos del paciente» de la primera hora agendada y devuelve el enlace a la ficha. */
async function enlaceFicha(page: Page) {
  await entrar(page, '/agenda', 'Agenda');
  await esperarEventos(page);
  const hora = page.locator('.sx__event').first();
  test.skip((await hora.count()) === 0, 'No hay horas agendadas en la semana actual');
  await hora.click();
  await page.getByRole('dialog').first().getByRole('button', { name: 'Ver datos del paciente' }).click();
  const enlace = page.getByRole('link', { name: /ver ficha cl[ií]nica/i }).first();
  await expect(enlace).toBeVisible();
  return enlace;
}

test.describe('Ficha clínica', () => {
  test('CP-040 La Ficha clínica de un paciente de la Agenda abre con su título y sin errores de servidor', async ({ page, red }, info) => {
    const enlace = await enlaceFicha(page);
    const ruta = await enlace.getAttribute('href');
    expect(ruta).toMatch(/^\/ficha-clinica\//);
    await page.goto(ruta!); // misma pestaña: conserva la sesión (ver HAL-038)
    await expect(page).toHaveTitle('Ficha clínica | Medfull');
    await expect(page.getByRole('main').getByRole('button', { name: 'Resumen' }).first()).toBeVisible();
    await page.waitForLoadState('networkidle').catch(() => {});
    await evidencia(page, info, 'ficha_clinica', 'ficha', [page.getByRole('main'), ...datosPersonales(page)]);
    const errores = red.peticiones.filter((p) => typeof p.estado === 'number' && p.estado >= 500);
    expect(errores, JSON.stringify(errores, null, 2)).toEqual([]);
  });

  // El enlace usa target="_blank" rel="noopener": la pestaña nueva no recibe sessionStorage y cae en el login.
  // (No se prueba abriendo la pestaña: la suite inyecta la sesión en toda pestaña nueva y la prueba pasaría sin razón.)
  test('[HAL-038] «Ver ficha clínica» no abre una pestaña nueva que pierde la sesión', async ({ page }) => {
    const enlace = await enlaceFicha(page);
    expect(await enlace.getAttribute('target'), 'Abre en pestaña nueva, donde la sesión (sessionStorage) no existe').not.toBe('_blank');
  });

  test('[HAL-039] La Ficha clínica no deja errores 4xx sin manejar', async ({ page, red }) => {
    const enlace = await enlaceFicha(page);
    await page.goto((await enlace.getAttribute('href'))!);
    await expect(page).toHaveTitle('Ficha clínica | Medfull');
    await page.waitForLoadState('networkidle').catch(() => {});
    const errores = red.peticiones
      .filter((p) => typeof p.estado === 'number' && p.estado >= 400 && /azure-api\.net/.test(p.url))
      .map((p) => `${p.estado} ${p.url.replace(/[0-9a-f-]{36}/g, '{id}').replace(/\?.*/, '')}`);
    expect(errores, 'Peticiones con error al abrir la ficha').toEqual([]);
  });
});
