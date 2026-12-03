/**
 * Módulo: Disponibilidad (/calendar). Casos CP-011, CP-019 y CP-020; hallazgos HAL-015, HAL-016, HAL-018 (desde IT-12) y HAL-023.
 * Solo lectura: los diálogos se abren y se cancelan; nunca se presiona Guardar ni la papelera.
 */
import { test, expect, entrar, esperarEventos, evidencia, type Page } from '../../fixtures';

async function vista(page: Page, nombre: 'Día' | 'Semana' | 'Mes') {
  await page.getByRole('button', { name: 'Seleccionar vista', exact: true }).click();
  await page.getByRole('button', { name: `Seleccionar vista ${nombre}` }).click();
  await expect(page.getByRole('button', { name: 'Seleccionar vista', exact: true })).toHaveText(nombre);
  await page.waitForLoadState('networkidle').catch(() => {});
  await esperarEventos(page);
}

/** Primer día futuro sin bloques en la grilla mensual (para abrir «Agregar» sin tocar datos). */
async function diaFuturoLibre(page: Page) {
  const hoy = new Date();
  for (let d = 1; d <= 20; d++) {
    const f = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + d);
    const etiqueta = f.toLocaleDateString('es-CL', { day: 'numeric', month: 'long', year: 'numeric' }).replace(/ de (\d{4})$/, ' de $1');
    const celda = page.getByLabel(etiqueta, { exact: true });
    if ((await celda.count()) === 1 && (await celda.locator('.sx__event').count()) === 0) return celda;
  }
  throw new Error('No hay un día futuro libre en la vista actual');
}

test.describe('Disponibilidad', () => {
  test.beforeEach(async ({ page }) => {
    await entrar(page, '/calendar', 'Calendario');
    await esperarEventos(page);
  });

  test('CP-011 El calendario de disponibilidad carga y cambia de vista', async ({ page }, info) => {
    await expect(page.getByText('Instituciones')).toBeVisible();
    await evidencia(page, info, 'disponibilidad', 'vista_mes');
    await vista(page, 'Semana');
    await evidencia(page, info, 'disponibilidad', 'vista_semana');
    await vista(page, 'Día');
    await vista(page, 'Mes');
  });

  test('CP-011 Disponibilidad no muestra horas agendadas (solo bloques con rango horario)', async ({ page }) => {
    const bloques = page.locator('.sx__event');
    const n = await bloques.count();
    for (let i = 0; i < n; i++) await expect(bloques.nth(i)).toHaveText(/\d{2}:\d{2} - \d{2}:\d{2}/);
  });

  test('CP-019 «Agregar Disponibilidad» se abre en vista Mes con todos sus campos y se cancela', async ({ page }, info) => {
    await (await diaFuturoLibre(page)).click();
    const dlg = page.getByRole('dialog', { name: 'Agregar Disponibilidad' });
    await expect(dlg).toBeVisible();
    for (const campo of ['Servicio', 'Institución', 'Fecha', 'Hora inicio', 'Hora término', 'Repetir'])
      await expect(dlg.getByText(campo, { exact: true }).first()).toBeVisible();
    await evidencia(page, info, 'disponibilidad', 'agregar');
    await dlg.getByRole('button', { name: 'Cancelar' }).click();
    await expect(dlg).toBeHidden();
  });

  test('CP-020 «Editar disponibilidad» en vista Semana queda sobre el encabezado (z-index)', async ({ page }, info) => {
    await vista(page, 'Semana');
    const editable = page.locator('.sx__event').filter({ has: page.locator('button') }).first();
    test.skip((await editable.count()) === 0, 'No hay bloques futuros esta semana para abrir «Editar»');
    await editable.getByText(/\d{2}:\d{2} - \d{2}:\d{2}/).first().click();
    const dlg = page.getByRole('dialog', { name: 'Editar disponibilidad' });
    await expect(dlg).toBeVisible();
    const caja = await page.locator('.sx__week-grid__day-name').first().boundingBox();
    const encimaDelEncabezado = await page.evaluate(
      ([x, y]) => !!document.elementFromPoint(x, y)?.closest('.sx__week-header'),
      [caja!.x + caja!.width / 2, caja!.y + caja!.height / 2],
    );
    expect(encimaDelEncabezado, 'El encabezado de días tapa el oscurecido del diálogo').toBe(false);
    await evidencia(page, info, 'disponibilidad', 'editar_semana');
    await dlg.getByRole('button', { name: 'Cancelar' }).click();
    await expect(dlg).toBeHidden();
  });

  // Desde IT-12: hasta IT-11 la escala de la vista Semana partía en «1» y sin formato de hora (sin la fila de las 0).
  test('[HAL-018] La escala de la vista Semana parte en la hora 0 y con formato de hora', async ({ page }) => {
    await vista(page, 'Semana');
    const etiquetas = (await page.locator('.sx__week-grid__hour').allTextContents()).map((t) => t.trim()).filter(Boolean);
    expect(etiquetas.length, 'Etiquetas de la escala horaria').toBeGreaterThan(0);
    expect(etiquetas[0], `Primeras etiquetas: ${etiquetas.slice(0, 3).join(', ')}`).toMatch(/^0?0:00$/);
    expect(etiquetas.every((t) => /^\d{1,2}:\d{2}$/.test(t)), `Etiquetas sin formato de hora: ${etiquetas.filter((t) => !/^\d{1,2}:\d{2}$/.test(t)).join(', ')}`).toBe(true);
  });

  test('[HAL-016] El selector Servicio no repite opciones', async ({ page }) => {
    await (await diaFuturoLibre(page)).click();
    const dlg = page.getByRole('dialog', { name: 'Agregar Disponibilidad' });
    await dlg.getByRole('combobox').first().click();
    const opciones = (await page.getByRole('option').allTextContents()).map((t) => t.trim());
    await page.keyboard.press('Escape');
    await dlg.getByRole('button', { name: 'Cancelar' }).click();
    expect(opciones.length).toBeGreaterThan(0);
    expect(opciones, `Opciones: ${opciones.join(', ')}`).toEqual([...new Set(opciones)]);
  });

  test('[HAL-015] En vista Semana, un clic en un espacio vacío abre «Agregar Disponibilidad»', async ({ page }) => {
    await vista(page, 'Semana');
    const dias = page.locator('.sx__time-grid-day');
    const n = await dias.count();
    let libre = -1;
    for (let i = n - 1; i >= 0; i--) if ((await dias.nth(i).locator('.sx__event').count()) === 0) { libre = i; break; }
    test.skip(libre < 0, 'No hay un día libre esta semana');
    await dias.nth(libre).click({ position: { x: 40, y: 600 } });
    const dlg = page.getByRole('dialog', { name: 'Agregar Disponibilidad' });
    await expect(dlg).toBeVisible({ timeout: 3000 });
    await dlg.getByRole('button', { name: 'Cancelar' }).click();
  });
});

// Fuera del describe: necesita escuchar la red desde antes de entrar, sin el beforeEach que ya abre el calendario.
test.describe('Disponibilidad, primera carga', () => {
  test('[HAL-023] La primera carga pide el rango en hora de Chile, no en UTC', async ({ page }) => {
    const pedidos: string[] = [];
    page.on('request', (q) => { if (/\/Availabilities\?/.test(q.url())) pedidos.push(q.url()); });
    await entrar(page, '/calendar', 'Calendario');
    expect(pedidos.length, 'Peticiones de Availabilities al abrir').toBeGreaterThan(0);
    const inicio = decodeURIComponent(/initDate=([^&]+)/.exec(pedidos[0])?.[1] ?? '');
    // Medianoche en Chile es 03:00 o 04:00 UTC según el horario; T00:00:00.000Z es medianoche en Greenwich (21:00 del día anterior en Chile).
    expect(inicio, 'initDate de la primera petición').not.toMatch(/T00:00:00(\.000)?Z$/);
  });
});
