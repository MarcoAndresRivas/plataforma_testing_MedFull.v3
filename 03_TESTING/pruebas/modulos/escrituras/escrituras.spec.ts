/**
 * Módulo: pruebas con escritura (desde IT-13). Proyecto «escrituras», solo con QA_ESCRITURAS=1
 * (powershell -File .\ejecutar_pruebas.ps1 -Iteracion IT-xx -Escrituras).
 *
 * Automatiza las escrituras que hasta IT-13 se hacían a mano en cada iteración:
 *   - HAL-043 / HAL-045 / CP-020: Disponibilidad Teleconsulta → crear, editar (término inválido y válido) y eliminar.
 *   - HAL-044: Consulta Presencial en una institución sin precio → el aviso de precios y nada creado.
 *   - HAL-042: la API de usuarios no debe aceptar cambios en CreatedAt (se restaura siempre). Desde IT-15 prueba los dos
 *     endpoints: PATCH Users/{id} y el nuevo Users/{id}/Test que usa la app desde el build del 11/12.
 *   - HAL-053 (IT-15): Preferencias guarda un cambio (sonido) y lo revierte; falla si el PATCH del perfil no responde 2xx.
 *   - HAL-049: avisos y confirmaciones de Exámenes y Formularios.
 *
 * Reglas:
 *   - Autorizado por el tester con cuentas de prueba aunque quede en producción (27/11/2026).
 *   - Todo lleva «PRUEBA QA <ITERACION>» o usa días futuros libres, a las 22:00, y se borra o restaura en la misma prueba.
 *   - testEscritura corta cualquier escritura a /medfull/v2 (producción) y la prueba falla si hubo alguna.
 *   - Cada escritura queda en resultados/escrituras.jsonl (método, url sin ids, estado).
 *   - Los diálogos nativos (confirm) se cancelan y se registran: no se borra nada con ellos.
 */
import {
  testEscritura as test, expect, entrar, abrir, evidencia, marcaQA,
  type Page, type Locator, type Escritura,
} from '../../fixtures';

// Modo normal (no serial): cada prueba es independiente y limpia lo suyo. En modo serial, un hallazgo abierto
// (p. ej. HAL-042) hacía saltar las pruebas siguientes; pasó en el cierre de IT-13 con HAL-049 y el estado limpio.

const ok = (e?: Escritura) => typeof e?.estado === 'number' && e.estado < 300;
const nuevas = (todas: Escritura[], desde: number, metodo: string, url: RegExp) =>
  todas.slice(desde).filter((e) => e.metodo === metodo && url.test(e.url));

/** Lee los avisos (sonner) que aparecen durante `ms` después de una acción. */
async function avisosTras(page: Page, accion: () => Promise<unknown>, ms = 3500): Promise<string[]> {
  const vistos: string[] = [];
  await accion();
  for (let t = 0; t < ms; t += 250) {
    for (const a of await page.locator('[data-sonner-toast]').allInnerTexts()) if (!vistos.includes(a.trim())) vistos.push(a.trim());
    await page.waitForTimeout(250);
  }
  return vistos;
}

async function elegir(page: Page, dialogo: Locator, indice: number | 'ultimo', opcion: RegExp) {
  const combos = dialogo.getByRole('combobox');
  const combo = indice === 'ultimo' ? combos.last() : combos.nth(indice);
  await combo.click();
  await page.getByRole('option', { name: opcion }).first().click();
  await page.waitForTimeout(300);
}

const etiquetaDia = (f: Date) => f.toLocaleDateString('es-CL', { day: 'numeric', month: 'long', year: 'numeric' });

/** Días futuros (desde mañana + `desde`) sin bloques en la grilla mensual visible. */
async function diasLibres(page: Page, cuantos: number, desde = 2): Promise<string[]> {
  const hoy = new Date();
  const libres: string[] = [];
  for (let d = desde; d <= 25 && libres.length < cuantos; d++) {
    const etiqueta = etiquetaDia(new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + d));
    const celda = page.getByRole('main').getByLabel(etiqueta, { exact: true });
    if ((await celda.count()) === 1 && (await celda.locator('.sx__event').count()) === 0) libres.push(etiqueta);
  }
  if (libres.length < cuantos) throw new Error('No hay suficientes días futuros libres en la grilla del mes');
  return libres;
}

const celdaDe = (page: Page, etiqueta: string) => page.getByRole('main').getByLabel(etiqueta, { exact: true });

/** Borra los bloques de las 22:00 creados por la prueba en ese día (diálogo propio «Eliminar Disponibilidad»). */
async function borrarBloquesQA(page: Page, etiqueta: string) {
  await entrar(page, '/calendar', 'Calendario');
  const celda = celdaDe(page, etiqueta);
  for (let i = 0; i < 3; i++) {
    const bloque = celda.locator('.sx__event').filter({ hasText: /^\s*22:00 - 2[23]:\d{2}\s*$/ }).first();
    if ((await bloque.count()) === 0) return;
    await bloque.getByRole('button', { name: 'Eliminar disponibilidad' }).click();
    const dlg = page.getByRole('dialog', { name: /Eliminar Disponibilidad/i });
    await dlg.getByRole('button', { name: 'Eliminar', exact: true }).click();
    await expect(dlg).toBeHidden();
    await page.waitForTimeout(1500);
  }
}

test.describe('Escrituras', () => {
  // Red de seguridad (desde IT-19): si la limpieza dentro de una prueba se corta (p. ej. por tiempo en la corrida
  // larga), este afterEach borra por API cualquier bloque de disponibilidad de prueba que haya quedado, para no
  // dejar datos en producción. La suite corre en serie (workers: 1), así que ningún bloque de las 22:00 pertenece a
  // otra prueba en curso. Convención de la suite: los bloques de prueba empiezan a las 22:00 (hora local). Es
  // best-effort: envuelto en try/catch, nunca hace fallar la prueba.
  test.afterEach(async ({ page }) => {
    try {
      if (!page.url().startsWith('http')) await page.goto('/calendar');
      const auth = await page.evaluate(() => sessionStorage.getItem('authState'));
      if (!auth) return;
      const { accessToken, user } = JSON.parse(auth);
      if (!accessToken || !user?.UserId) return;
      const api = 'https://dsaludprod.azure-api.net/admin/v2/api';
      const headers = { Authorization: `Bearer ${accessToken}` };
      const dia = 86_400_000;
      const init = new Date(Date.now() - dia).toISOString();
      const fin = new Date(Date.now() + 120 * dia).toISOString();
      const r = await page.request.get(`${api}/Availabilities?userId=${user.UserId}&initDate=${init}&endDate=${fin}`, { headers });
      if (!r.ok()) return;
      const bloques = await r.json();
      for (const b of Array.isArray(bloques) ? bloques : []) {
        if (/T22:00:00/.test(b.InitDate ?? '') && b.AvailabilityId) {
          await page.request.fetch(`${api}/Availabilities/${b.AvailabilityId}`, { method: 'DELETE', headers }).catch(() => {});
        }
      }
    } catch {
      /* la limpieza es best-effort; no debe hacer fallar la prueba */
    }
  });

  test('[HAL-043] [HAL-045] CP-020 Disponibilidad Teleconsulta: crear, editar y eliminar', async ({ page, escrituras }, info) => {
    // Desde IT-15: en la corrida larga (73 pruebas) la prueba llegó a los 45 s antes del guardado válido y dejó el bloque 22:00 - 22:45; el borrado del «finally» también se corta con el tiempo.
    test.setTimeout(120_000);
    await entrar(page, '/calendar', 'Calendario');
    const [dia] = await diasLibres(page, 1);
    let creado = false;
    try {
      // HAL-043: crear Teleconsulta
      await celdaDe(page, dia).click();
      const agregar = page.getByRole('dialog', { name: 'Agregar Disponibilidad' });
      await elegir(page, agregar, 0, /Teleconsulta/);
      await elegir(page, agregar, 2, /^22:00$/);
      await elegir(page, agregar, 3, /^22:30$/);
      let n = escrituras.length;
      const avisoCrear = await avisosTras(page, () => agregar.getByRole('button', { name: 'Guardar' }).click());
      const post = nuevas(escrituras, n, 'POST', /\/Availabilities/)[0];
      creado = ok(post);
      expect(post?.estado, `POST Availabilities · avisos: ${avisoCrear.join(' | ')}`).toBeLessThan(300);
      expect(avisoCrear.join(' | ')).toMatch(/se creó correctamente/i);
      await expect(celdaDe(page, dia)).toContainText('22:00 - 22:30');

      // CP-020: «Editar disponibilidad» desde la vista Semana queda sobre el encabezado
      await page.getByRole('button', { name: 'Seleccionar vista', exact: true }).click();
      await page.getByRole('button', { name: 'Seleccionar vista Semana' }).click();
      const bloqueSemana = page.locator('.sx__event').filter({ has: page.locator('button') }).filter({ hasText: '22:00 - 22:30' }).first();
      for (let s = 0; s < 4 && (await bloqueSemana.count()) === 0; s++) {
        await page.getByRole('main').getByRole('button', { name: 'Siguiente período' }).click();
        await page.waitForTimeout(1200);
      }
      await bloqueSemana.getByText('22:00 - 22:30').first().click();
      const editarSemana = page.getByRole('dialog', { name: 'Editar disponibilidad' });
      await expect(editarSemana).toBeVisible();
      // Desde la vista Semana el formulario se abre vacío y se llena un instante después: se espera a que cargue
      // (la evidencia de CP-020 de IT-06 a IT-13 se tomó antes y mostraba el formulario vacío).
      await expect(editarSemana.getByRole('combobox').first(), 'El formulario de edición carga el servicio del bloque').toHaveText(/Teleconsulta/, { timeout: 10_000 });
      const caja = await page.locator('.sx__week-grid__day-name').first().boundingBox();
      const encimaDelEncabezado = await page.evaluate(
        ([x, y]) => !!document.elementFromPoint(x, y)?.closest('.sx__week-header'),
        [caja!.x + caja!.width / 2, caja!.y + caja!.height / 2],
      );
      expect(encimaDelEncabezado, 'CP-020: el encabezado de días tapa el oscurecido del diálogo').toBe(false);
      await evidencia(page, info, 'escritura_disp', 'editar_semana');
      await editarSemana.getByRole('button', { name: 'Cancelar' }).click();

      // HAL-045: término anterior al inicio → aviso y nada enviado
      await entrar(page, '/calendar', 'Calendario');
      await celdaDe(page, dia).getByRole('button', { name: 'Editar disponibilidad' }).first().click();
      const editar = page.getByRole('dialog', { name: 'Editar disponibilidad' });
      await elegir(page, editar, 'ultimo', /^21:00$/);
      n = escrituras.length;
      const avisoInvalido = await avisosTras(page, () => editar.getByRole('button', { name: 'Guardar' }).click());
      expect(nuevas(escrituras, n, 'PATCH', /\/Availabilities\//), 'HAL-045: no debe enviarse el PATCH con término anterior al inicio').toEqual([]);
      expect(avisoInvalido.join(' | '), 'HAL-045: aviso de horario inválido').toMatch(/posterior a la hora de inicio/i);
      await evidencia(page, info, 'escritura_disp', 'termino_antes_de_inicio');

      // Edición válida: término 22:45 → se guarda y queda al recargar
      await elegir(page, editar, 'ultimo', /^22:45$/);
      n = escrituras.length;
      const avisoValido = await avisosTras(page, () => editar.getByRole('button', { name: 'Guardar' }).click());
      expect(nuevas(escrituras, n, 'PATCH', /\/Availabilities\//)[0]?.estado, `PATCH válido · avisos: ${avisoValido.join(' | ')}`).toBeLessThan(300);
      await entrar(page, '/calendar', 'Calendario');
      await expect(celdaDe(page, dia)).toContainText('22:00 - 22:45');
    } finally {
      if (creado) await borrarBloquesQA(page, dia);
    }
    await entrar(page, '/calendar', 'Calendario');
    await expect(celdaDe(page, dia).locator('.sx__event'), 'El día de prueba debe quedar sin bloques').toHaveCount(0);
  });

  test('[HAL-044] Consulta Presencial sin precio configurado avisa y no crea el bloque', async ({ page, escrituras }, info) => {
    await entrar(page, '/calendar', 'Calendario');
    const [dia] = await diasLibres(page, 1, 3);
    await celdaDe(page, dia).click();
    const agregar = page.getByRole('dialog', { name: 'Agregar Disponibilidad' });
    await elegir(page, agregar, 0, /Consulta Presencial/);
    const institucion = agregar.getByRole('combobox').nth(1);
    await institucion.click();
    const biobio = page.getByRole('option', { name: /Biob/ });
    test.skip((await biobio.count()) === 0, 'La cuenta de prueba ya no tiene la institución sin precio (Clínica Biobío)');
    await biobio.first().click();
    await elegir(page, agregar, 2, /^22:00$/);
    await elegir(page, agregar, 3, /^22:30$/);
    const n = escrituras.length;
    const avisos = await avisosTras(page, () => agregar.getByRole('button', { name: 'Guardar' }).click());
    await evidencia(page, info, 'escritura_disp', 'presencial_sin_precio');
    const creado = nuevas(escrituras, n, 'POST', /\/Availabilities/).some(ok);
    if (await agregar.isVisible()) await agregar.getByRole('button', { name: 'Cancelar' }).click();
    if (creado) await borrarBloquesQA(page, dia);
    expect(creado, 'HAL-044: se creó un bloque presencial sin precio').toBe(false);
    expect(avisos.join(' | '), 'HAL-044: aviso de precios').toMatch(/Configura los precios de consulta/i);
  });

  test('[HAL-042] La API de usuarios no acepta cambios en CreatedAt', async ({ page }) => {
    test.skip(true, 'HAL-042: el equipo lo acepta (21/12/2026). La app ya no lo permite (PATCH /Users/Update/Self rechaza, 400); se acepta que PATCH /Users/{id} siga aceptando el cambio al llamarlo directo. Reactivar si se valida ese endpoint.');
    await abrir(page, '/dashboard', '¡Bienvenido a Medfull!');
    const r = await page.evaluate(async () => {
      const a = JSON.parse(sessionStorage.getItem('authState') ?? '{}');
      const url = 'https://dsaludprod.azure-api.net/admin/v2/api/Users/' + a.user?.UserId;
      const auth = { Authorization: 'Bearer ' + a.accessToken };
      // La API omite IsNotificationSoundActive cuando vale false: se lee como false.
      const get = async () => { const j = await (await fetch(url, { headers: auth })).json(); const u = j.Data ?? j.data ?? j; return { ...u, IsNotificationSoundActive: u.IsNotificationSoundActive === true }; };
      const antes = await get();
      if (antes.CreatedAt === undefined) return { error: 'No se pudo leer el usuario' };
      // 'SELF' = PATCH /Users/Update/Self, el endpoint que usa la app desde el build del 21/12.
      const patch = (sufijo: string, ops: unknown) => fetch(sufijo === 'SELF' ? 'https://dsaludprod.azure-api.net/admin/v2/api/Users/Update/Self' : url + sufijo, { method: 'PATCH', headers: { ...auth, 'Content-Type': 'application/json-patch+json' }, body: JSON.stringify(ops) });
      // Desde el build del 11/12 la app guarda el perfil en Users/{id}/Test; se prueban los dos endpoints.
      // Desde IT-16 cada endpoint recibe dos cargas: campo permitido + /CreatedAt y /CreatedAt solo (un filtro que exija
      // «al menos un campo permitido» no debe dejarlo pasar). Si algo cambia, se restaura por cualquiera de los dos endpoints.
      const estados: string[] = [];
      const cambiaron: string[] = [];
      let restaurado = true;
      const restaurar = async () => {
        for (const s of ['SELF', '', '/Test']) {
          if ((await get()).CreatedAt === antes.CreatedAt) return;
          await patch(s, [{ op: 'replace', path: '/CreatedAt', value: antes.CreatedAt }]);
        }
      };
      try {
        for (const sufijo of ['SELF', '', '/Test']) {
          const cargas: Record<string, unknown[]> = {
            'permitido+CreatedAt': [
              { op: 'replace', path: '/IsNotificationSoundActive', value: antes.IsNotificationSoundActive },
              { op: 'replace', path: '/CreatedAt', value: '2000-01-01T00:00:00' },
            ],
            'solo CreatedAt': [{ op: 'replace', path: '/CreatedAt', value: '2000-01-01T00:00:00' }],
          };
          for (const [nombre, ops] of Object.entries(cargas)) {
            const estado = (await patch(sufijo, ops)).status;
            estados.push(`${sufijo === 'SELF' ? 'Users/Update/Self' : 'Users/{id}' + sufijo} ${nombre} ${estado}`);
            if ((await get()).CreatedAt !== antes.CreatedAt) {
              cambiaron.push(`${sufijo === 'SELF' ? 'Users/Update/Self' : 'Users/{id}' + sufijo} (${nombre})`);
              await restaurar();
            }
          }
        }
      } finally {
        await restaurar();
        const despues = await get();
        restaurado = despues.CreatedAt === antes.CreatedAt && despues.IsNotificationSoundActive === antes.IsNotificationSoundActive;
      }
      return { estados: estados.join(', '), cambiaron, restaurado };
    });
    expect(r.error, r.error).toBeUndefined();
    expect(r.restaurado, 'CreatedAt y la preferencia de sonido deben quedar con su valor original').toBe(true);
    expect(r.cambiaron, `HAL-042: el PATCH cambió CreatedAt (se restauró). Estados: ${r.estados}`).toEqual([]);
  });

  test('[HAL-053] Preferencias guarda un cambio y lo revierte', async ({ page, escrituras }, info) => {
    await abrir(page, '/perfil/preferencias', 'Preferencias');
    const sonido = page.getByRole('switch', { name: /Sonido en notificaciones/i });
    await expect(sonido).toBeVisible();
    const antes = await sonido.getAttribute('aria-checked');
    const n = escrituras.length;
    const avisos = await avisosTras(page, () => sonido.click());
    await evidencia(page, info, 'escritura_pref', 'sonido_cambiado');
    const envios = nuevas(escrituras, n, 'PATCH', /\/Users\//);
    // Siempre se vuelve al valor original (si el cambio no se guardó, el interruptor ya está en el original).
    if ((await sonido.getAttribute('aria-checked')) !== antes) await avisosTras(page, () => sonido.click(), 2500);
    expect(await sonido.getAttribute('aria-checked'), 'El interruptor de sonido debe quedar como estaba').toBe(antes);
    const detalle = envios.map((e) => `${e.metodo} ${e.url} ${e.estado}`).join('; ') || 'ninguna petición';
    expect(envios.length, 'HAL-053: la pantalla no envió el cambio').toBeGreaterThan(0);
    expect(envios.every(ok), `HAL-053: el cambio de Preferencias no se guardó (${detalle}). Avisos: ${avisos.join(' | ')}`).toBe(true);
    expect(avisos.join(' | '), 'HAL-053: aviso de error al guardar').not.toMatch(/No se pudo actualizar el perfil/i);
  });

  test('[HAL-049] Exámenes y Formularios avisan y confirman como el resto de la app', async ({ page, escrituras, dialogosNativos }, info) => {
    const grupo = `${marcaQA()} Examenes`;
    const formulario = `${marcaQA()} Formulario`;
    const problemas: string[] = [];

    // Exámenes predeterminados
    await abrir(page, '/formularios/examenes-predeterminados', 'Exámenes predeterminados');
    await page.getByRole('main').getByRole('button', { name: 'Agregar' }).click();
    let dlg = page.getByRole('dialog').first();
    let n = escrituras.length;
    const avisoVacio = await avisosTras(page, () => dlg.getByRole('button', { name: 'Guardar' }).click(), 1500);
    const burbuja = await dlg.locator('input').first().evaluate((i: HTMLInputElement) => i.validationMessage).catch(() => '');
    if (burbuja) problemas.push(`Exámenes con nombre vacío muestra la burbuja del navegador («${burbuja}»)`);
    if (!avisoVacio.length && !burbuja) problemas.push('Exámenes con nombre vacío no avisa nada');
    if (nuevas(escrituras, n, 'POST', /ExamGroups/).length) problemas.push('Exámenes envió un grupo con nombre vacío');
    await dlg.getByRole('textbox').first().fill(grupo);
    n = escrituras.length;
    const avisoCrear = await avisosTras(page, () => dlg.getByRole('button', { name: 'Guardar' }).click());
    expect(nuevas(escrituras, n, 'POST', /ExamGroups/)[0]?.estado, 'POST ExamGroups').toBeLessThan(300);
    if (!avisoCrear.some((a) => /^El grupo de exámenes se creó correctamente\.?$/i.test(a))) problemas.push(`Exámenes al crear avisa: ${avisoCrear.join(' | ') || '(nada)'}`);
    try {
      const fila = page.getByRole('main').locator('tbody tr').filter({ hasText: grupo }).first();
      await fila.getByRole('button', { name: /Eliminar/i }).first().click();
      await page.waitForTimeout(800);
      if (dialogosNativos.length) problemas.push(`Exámenes pide confirmar con un diálogo nativo (${dialogosNativos.join('; ')})`);
      const conf = page.getByRole('dialog').filter({ hasText: /Eliminar/ }).first();
      if (await conf.isVisible()) {
        n = escrituras.length;
        const avisoBorrar = await avisosTras(page, () => conf.getByRole('button', { name: 'Eliminar', exact: true }).click());
        expect(nuevas(escrituras, n, 'DELETE', /ExamGroups/)[0]?.estado, 'DELETE ExamGroups').toBeLessThan(300);
        if (!avisoBorrar.some((a) => /se eliminó correctamente/i.test(a))) problemas.push(`Exámenes al eliminar avisa: ${avisoBorrar.join(' | ') || '(nada)'}`);
      }
    } finally {
      await abrir(page, '/formularios/examenes-predeterminados', 'Exámenes predeterminados');
      await expect(page.getByRole('main').locator('tbody tr').filter({ hasText: grupo }), 'El grupo de prueba quedó sin borrar').toHaveCount(0);
    }

    // Formularios de atención
    await abrir(page, '/formularios/atencion', 'Formularios de atención');
    await page.getByRole('main').getByRole('button', { name: 'Agregar' }).click();
    dlg = page.getByRole('dialog').first();
    await dlg.getByRole('textbox').first().fill(formulario);
    n = escrituras.length;
    const avisoForm = await avisosTras(page, () => dlg.getByRole('button', { name: 'Guardar' }).click());
    expect(nuevas(escrituras, n, 'POST', /\/Forms/)[0]?.estado, 'POST Forms').toBeLessThan(300);
    if (!avisoForm.some((a) => /^El formulario se creó correctamente\.?$/.test(a))) problemas.push(`Formularios al crear avisa: ${avisoForm.join(' | ') || '(nada)'}`);
    try {
      if (!page.url().endsWith('/formularios/atencion')) await abrir(page, '/formularios/atencion', 'Formularios de atención');
      const fila = page.getByRole('main').locator('tbody tr').filter({ hasText: formulario }).first();
      await fila.getByRole('button', { name: /Eliminar/i }).first().click();
      const conf = page.getByRole('dialog').filter({ hasText: /Eliminar/ }).first();
      n = escrituras.length;
      const avisoBorrar = await avisosTras(page, () => conf.getByRole('button', { name: 'Eliminar', exact: true }).click());
      expect(nuevas(escrituras, n, 'DELETE', /\/Forms\//)[0]?.estado, 'DELETE Forms').toBeLessThan(300);
      if (!avisoBorrar.some((a) => /^El formulario se eliminó correctamente\.?$/.test(a))) problemas.push(`Formularios al eliminar avisa: ${avisoBorrar.join(' | ') || '(nada)'}`);
    } finally {
      await abrir(page, '/formularios/atencion', 'Formularios de atención');
      await expect(page.getByRole('main').locator('tbody tr').filter({ hasText: formulario }), 'El formulario de prueba quedó sin borrar').toHaveCount(0);
    }
    await evidencia(page, info, 'escritura_form', 'sin_datos_de_prueba');
    expect(problemas, 'HAL-049: avisos y confirmaciones').toEqual([]);
  });

  test('Estado limpio: no quedan datos «PRUEBA QA» de esta corrida', async ({ page }) => {
    for (const [ruta, titulo] of [['/formularios/examenes-predeterminados', 'Exámenes predeterminados'], ['/formularios/atencion', 'Formularios de atención']]) {
      await abrir(page, ruta, titulo);
      await expect(page.getByRole('main').locator('tbody tr').filter({ hasText: 'PRUEBA QA' }), `Datos de prueba en ${ruta}`).toHaveCount(0);
    }
    // Desde IT-15: los bloques de Disponibilidad de las pruebas usan siempre 22:00; si una corrida se corta, quedan en el calendario.
    await abrir(page, '/calendar', 'Calendario');
    await expect(page.getByRole('main').locator('.sx__event').filter({ hasText: /22:00 - 22:\d{2}/ }), 'Bloques de prueba (22:00) en Disponibilidad').toHaveCount(0);
  });
});
