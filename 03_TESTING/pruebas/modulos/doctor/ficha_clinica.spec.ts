/**
 * Módulo: Ficha clínica (/ficha-clinica/:id), desde la Agenda. Caso CP-040; hallazgos HAL-038, HAL-039 y HAL-050.
 * Desde IT-10: si la semana actual no tiene horas, busca hasta 4 semanas atrás (buscarSemanaConHoras).
 * Se llega como el usuario: Agenda → hora → «Ver datos del paciente» → «Ver ficha clínica».
 * Solo lectura. La ficha tiene datos de salud: la captura tapa todo el contenido principal
 * y las pruebas nunca registran ids ni datos del paciente.
 */
import { test, expect, entrar, buscarSemanaConHoras, evidencia, datosPersonales, type Page } from '../../fixtures';

/** Abre el panel «Ver datos del paciente» de la primera hora agendada y devuelve el enlace a la ficha. */
async function enlaceFicha(page: Page) {
  await entrar(page, '/agenda', 'Agenda');
  const semanas = await buscarSemanaConHoras(page);
  test.skip(semanas < 0, 'No hay horas agendadas en la semana actual ni en las 4 anteriores');
  const hora = page.locator('.sx__event').first();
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
    // Desde IT-10 el título trae el nombre del paciente antes de «Ficha clínica» (HAL-050); aquí solo se exige la sección.
    await expect.poll(async () => (await page.title()).endsWith('Ficha clínica | Medfull'), { message: 'Título de la sección (no se muestra: puede tener el nombre del paciente)' }).toBe(true);
    await expect(page.getByRole('main').getByRole('button', { name: 'Resumen' }).first()).toBeVisible();
    await page.waitForLoadState('networkidle').catch(() => {});
    await evidencia(page, info, 'ficha_clinica', 'ficha', [page.getByRole('main'), ...datosPersonales(page)]);
    const errores = red.peticiones.filter((p) => typeof p.estado === 'number' && p.estado >= 500);
    expect(errores, JSON.stringify(errores, null, 2)).toEqual([]);
  });

  // Hasta IT-09 el enlace usaba target="_blank" rel="noopener": la pestaña nueva no recibe sessionStorage y cae en el login.
  // (No se prueba abriendo otra pestaña: la suite inyecta la sesión en toda pestaña nueva y la prueba pasaría sin razón.)
  // Desde IT-10 además se hace clic y se comprueba que la ficha abre en la misma pestaña.
  test('[HAL-038] «Ver ficha clínica» no abre una pestaña nueva que pierde la sesión', async ({ page }) => {
    const enlace = await enlaceFicha(page);
    expect(await enlace.getAttribute('target'), 'Abre en pestaña nueva, donde la sesión (sessionStorage) no existe').not.toBe('_blank');
    const pestanas = page.context().pages().length;
    await enlace.click();
    await expect(page).toHaveURL(/\/ficha-clinica\//);
    expect(page.context().pages().length, 'Pestañas abiertas después del clic').toBe(pestanas);
  });

  // Desde IT-12: el build index-nzmrJDJm captura en el frontend el 404 de Forms/Type/{tipo}/User/{id}/Default
  // (no hay formulario predeterminado) y devuelve vacío: ya no aparece «AxiosError» en la consola. La acción sugerida
  // del hallazgo aceptaba esa salida, así que ese 404 se tolera si no queda un error sin capturar.
  // Cualquier otro 4xx, o un AxiosError / «Uncaught» en la consola, hace fallar la prueba.
  test('[HAL-039] La Ficha clínica no deja errores 4xx sin manejar', async ({ page, red }) => {
    const consola: string[] = [];
    page.on('console', (m) => { if (m.type() === 'error') consola.push(m.text()); });
    page.on('pageerror', (e) => consola.push(`Uncaught ${e.message}`));
    const enlace = await enlaceFicha(page);
    await page.goto((await enlace.getAttribute('href'))!);
    await expect.poll(async () => (await page.title()).endsWith('Ficha clínica | Medfull'), { message: 'Título de la sección (no se muestra: puede tener el nombre del paciente)' }).toBe(true);
    await page.waitForLoadState('networkidle').catch(() => {});
    await page.waitForTimeout(1000);
    const TOLERADO = /\/Forms\/Type\/\d+\/User\/\{id\}\/Default$/;
    const errores = red.peticiones
      .filter((p) => typeof p.estado === 'number' && p.estado >= 400 && /azure-api\.net/.test(p.url))
      .map((p) => `${p.estado} ${p.url.replace(/[0-9a-f-]{36}/g, '{id}').replace(/\?.*/, '')}`)
      .filter((e) => !(e.startsWith('404 ') && TOLERADO.test(e)));
    const sinCapturar = consola.filter((t) => /AxiosError|Uncaught/i.test(t)).map((t) => t.replace(/[0-9a-f-]{36}/g, '{id}').slice(0, 160));
    expect(errores, 'Peticiones con error al abrir la ficha (sin contar el 404 ya capturado de Forms/Type/.../Default)').toEqual([]);
    expect(sinCapturar, 'Errores sin capturar en la consola').toEqual([]);
  });

  // Desde IT-10: el título de la pestaña lleva el nombre del paciente. No se muestra el título obtenido en el
  // mensaje de error, porque tendría ese nombre y quedaría en el reporte y en pruebas.csv.
  // El nombre solo aparece al entrar con el enlace (la app pasa el paciente en el estado de navegación);
  // abriendo la URL directo el título queda «Ficha clínica | Medfull». Por eso aquí se hace clic, como el médico.
  test('[HAL-050] El título de la pestaña de la Ficha clínica no muestra datos del paciente', async ({ page }) => {
    const enlace = await enlaceFicha(page);
    await enlace.click();
    await expect(page).toHaveURL(/\/ficha-clinica\//);
    await page.waitForLoadState('networkidle').catch(() => {});
    await page.waitForTimeout(1500);
    await expect.poll(async () => (await page.title()).endsWith('Ficha clínica | Medfull'), { message: 'Título de la sección (no se muestra: puede tener el nombre del paciente)' }).toBe(true);
    const titulo = await page.title();
    expect(titulo === 'Ficha clínica | Medfull', 'El título trae algo antes de «Ficha clínica | Medfull» (no se muestra: puede ser el nombre del paciente)').toBe(true);
  });
});
