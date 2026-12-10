/** Módulo: consistencia global. Casos CP-018, CP-027 y CP-042; desde IT-13, bloqueos de la CSP en la consola (HAL-052). */
import { test, expect, abrir, entrar } from '../../fixtures';

const RUTAS: [string, string][] = [
  ['/dashboard', 'Inicio'], ['/chat', 'Chat'], ['/agenda', 'Agenda'], ['/calendar', 'Calendario'],
  ['/documents', 'Documentos'], ['/alerts', 'Alertas'], ['/perfil', 'Perfil'], ['/perfil/preferencias', 'Preferencias'],
  ['/ingresos', 'Ingresos'], ['/equipo-medico', 'Equipo médico'], ['/formularios/atencion', 'Formularios de atención'],
  ['/formularios/cuestionarios', 'Cuestionario de atención'], ['/formularios/recetas-predeterminadas', 'Recetas predeterminadas'],
  ['/formularios/examenes-predeterminados', 'Exámenes predeterminados'],
];

test.describe('Global', () => {
  test('CP-018 Cada ruta muestra el título «<Sección> | Medfull»', async ({ page }) => {
    for (const [ruta, seccion] of RUTAS) {
      await abrir(page, ruta);
      await expect(page, `Título en ${ruta}`).toHaveTitle(`${seccion} | Medfull`);
    }
  });

  // Desde IT-06 falla ante cualquier petición al backend de producción (/medfull/v2): en IT-06 la Agenda
  // pedía GetAgendaForDisplay a producción y, si en ese recorrido no se tocaba el de prueba, la versión anterior pasaba igual.
  test('CP-027 [HAL-011] El frontend de QA usa solo el backend de prueba de Medfull', async ({ page, red }) => {
    await entrar(page, '/agenda', 'Agenda'); // pasa por el Dashboard y carga el panel de la Agenda
    const backends = [...new Set(red.peticiones.map((p) => p.url.match(/azure-api\.net\/(medfull[^/]*)\//)?.[1]).filter(Boolean))];
    const produccion = red.peticiones
      .filter((p) => /azure-api\.net\/medfull\/v2\//.test(p.url))
      .map((p) => p.url.replace(/[0-9a-f-]{36}/g, '{id}').replace(/\?.*/, ''));
    expect(produccion, `Peticiones al backend de producción (backends usados: ${backends.join(', ')})`).toEqual([]);
  });

  // Desde IT-06 revisa todos los botones visibles del Dashboard y de Disponibilidad (no solo la barra lateral),
  // y que ningún botón esté anidado dentro de otro.
  test('[HAL-021] Los botones de ícono tienen nombre accesible y no están anidados', async ({ page }) => {
    const revisar = async () =>
      page.evaluate(() => {
        const nombre = (b: Element) =>
          (b.getAttribute('aria-label') || b.getAttribute('title') || (b as HTMLElement).innerText || '').trim() ||
          (b.querySelector('img[alt]')?.getAttribute('alt') ?? '') ||
          (b.getAttribute('aria-labelledby') ? 'etiquetado' : '');
        const visibles = [...document.querySelectorAll('button, [role=button]')].filter((b) => (b as HTMLElement).offsetParent !== null);
        return {
          sinNombre: visibles.filter((b) => !nombre(b)).map((b) => (b.className || b.tagName).toString().slice(0, 40)),
          anidados: document.querySelectorAll('button button, button [role=button], [role=button] button').length,
        };
      });
    await abrir(page, '/dashboard', '¡Bienvenido a Medfull!');
    const dashboard = await revisar();
    await entrar(page, '/calendar', 'Calendario');
    const disponibilidad = await revisar();
    expect({ dashboard, disponibilidad }).toEqual({
      dashboard: { sinNombre: [], anidados: 0 },
      disponibilidad: { sinNombre: [], anidados: 0 },
    });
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

  // Ajustada en IT-13: la versión anterior miraba las respuestas ya registradas al terminar `entrar` y, como la
  // petición de Staffs sale poco después de que el Dashboard queda quieto, a veces aún no estaba (pasó en falso en el
  // cierre de IT-13). Ahora escucha las peticiones desde el inicio y espera la de Staffs hasta 15 s.
  test('[HAL-024] Equipo médico no se pide con size=99999999', async ({ page }) => {
    const staffs: string[] = [];
    page.on('request', (q) => { if (/\/Staffs\/User\//.test(q.url())) staffs.push(q.url().replace(/[0-9a-f-]{36}/g, '{id}')); });
    await entrar(page, '/calendar', 'Calendario');
    await expect.poll(() => staffs.length, { message: 'Petición de Equipo médico (Staffs/User)', timeout: 15_000 }).toBeGreaterThan(0);
    expect(staffs.filter((u) => u.includes('size=99999999'))).toEqual([]);
  });

  // Desde IT-14: el build del 10/12 guarda los catálogos durante la sesión (HAL-024, parte «peticiones repetidas»).
  // Pasa si Servicios, GetServices y Equipo médico se piden una sola vez aunque se cambie varias veces entre
  // Disponibilidad y Agenda. Si vuelve a repetirlas, falla. La parte «sin paginar» (size=99999999) sigue en la prueba anterior.
  test('[HAL-024] Los catálogos de Disponibilidad y Agenda se piden una sola vez por sesión', async ({ page }) => {
    const pedidas: string[] = [];
    page.on('request', (q) => {
      if (q.method() !== 'GET') return;
      const u = q.url().replace(/[0-9a-f]{8}-[0-9a-f-]{27}/gi, '{id}').replace(/^.*\/api/, '').replace(/\?.*$/, '');
      if (/^\/(Services|Users\/\{id\}\/GetServices|Staffs\/User\/\{id\})$/.test(u)) pedidas.push(u);
    });
    await entrar(page, '/calendar', 'Calendario');
    for (const icono of ['Agenda', 'Disponibilidad', 'Agenda', 'Disponibilidad']) {
      await page.getByRole('button', { name: icono, exact: true }).first().click();
      await page.waitForTimeout(1500);
      await page.waitForLoadState('networkidle').catch(() => {});
    }
    expect(pedidas.length, 'Se pidió al menos un catálogo (si no, la prueba no mide nada)').toBeGreaterThan(0);
    const repetidas = ['/Services', '/Users/{id}/GetServices', '/Staffs/User/{id}']
      .map((r) => `${r} ×${pedidas.filter((x) => x === r).length}`)
      .filter((t) => !t.endsWith('×0') && !t.endsWith('×1'));
    expect(repetidas, 'Catálogos pedidos más de una vez en la sesión').toEqual([]);
  });

  // Solo informa cuántos mensajes hay y de qué tipo: nunca imprime su contenido (puede traer datos personales).
  test('CP-042 [HAL-040] La consola no muestra datos del usuario ni mensajes de depuración', async ({ page }) => {
    const mensajes: string[] = [];
    page.on('console', (m) => mensajes.push(m.text()));
    await abrir(page, '/dashboard', '¡Bienvenido a Medfull!');
    await entrar(page, '/agenda', 'Agenda');
    const depuracion = mensajes.filter((t) => /getUser response|:>>|UserId|LastName/.test(t));
    expect(depuracion.length, `Mensajes de depuración o con datos del usuario en la consola (${depuracion.length})`).toBe(0);
  });

  // Desde IT-13: CP-042 solo buscaba datos personales y mensajes de depuración, así que no vio los errores que deja
  // la CSP nueva (HAL-052). Esta prueba recorre las secciones principales con la sesión del médico y falla si el
  // navegador bloquea alguna conexión, script, estilo o recurso por la Content-Security-Policy.
  test('[HAL-052] La consola no muestra bloqueos de la CSP al recorrer la app', async ({ page }) => {
    const bloqueos = new Map<string, number>();
    page.on('console', (m) => {
      const t = m.text();
      if (!/Content Security Policy/i.test(t)) return;
      const destino = (/'(https?:\/\/[^'?]+)/.exec(t)?.[1] ?? t.slice(0, 80)).replace(/[0-9a-f]{8}-[0-9a-f-]{27}/gi, '{id}');
      bloqueos.set(destino, (bloqueos.get(destino) ?? 0) + 1);
    });
    for (const [ruta, titulo] of [['/dashboard', '¡Bienvenido a Medfull!'], ['/chat', 'Chat'], ['/agenda', 'Agenda'], ['/calendar', 'Calendario'], ['/documents', 'Documentos'], ['/ingresos', 'Ingresos']] as const) {
      await abrir(page, ruta, titulo);
      await page.waitForTimeout(1500);
    }
    const lista = [...bloqueos].map(([u, n]) => `${u} (×${n})`);
    expect(lista, 'Recursos que la CSP bloqueó').toEqual([]);
  });
});
