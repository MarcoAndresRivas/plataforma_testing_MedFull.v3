/**
 * Módulo: Configuración (menú del engranaje). Casos CP-007 a CP-010, CP-012 a CP-014 y CP-024 a CP-026.
 * Solo comprueba que cada sección abre con su título y sin errores de servidor; no edita nada.
 * Desde IT-08 también: título de la pestaña (HAL-031) y nombre accesible de los botones de ícono (HAL-048).
 */
import { test, expect, abrir, evidencia, type Page } from '../../fixtures';

const SECCIONES: { caso: string; ruta: string; titulo: string; modulo: string; tapar?: (p: Page) => ReturnType<Page['locator']>[] }[] = [
  { caso: 'CP-007', ruta: '/perfil', titulo: 'Información personal', modulo: 'perfil', tapar: (p) => [
    p.getByRole('main').getByRole('textbox'),
    p.getByRole('main').locator('img'),
    p.getByRole('main').locator('[data-slot="popover-trigger"]'), // fecha de nacimiento
    p.getByRole('main').locator('div').filter({ has: p.getByRole('main').locator('img') }).filter({ hasText: /\S/ }).last(), // nombre y especialidad junto a la foto
    // IT-08: el localizador anterior dejó visible el nombre; se tapa también el bloque que sigue a la foto.
    p.getByRole('main').locator('img').first().locator('xpath=following-sibling::*[1]'),
    p.getByRole('main').locator('img').first().locator('xpath=ancestor::*[1]/following-sibling::*[1]'),
    // IT-10: tampoco bastó. Estructura real: tarjeta > div.px-6 > [div.relative (foto y botón), div (nombre y especialidad)].
    // Se tapa el bloque completo de la cabecera (foto + nombre), comprobado en el ambiente el 01/12/2026.
    p.getByRole('main').locator('img').first().locator('xpath=ancestor::*[2]/following-sibling::*[1]'),
    p.getByRole('main').locator('img').first().locator('xpath=ancestor::*[3]'),
  ] },
  { caso: 'CP-008', ruta: '/perfil/preferencias', titulo: 'Preferencias', modulo: 'preferencias' },
  { caso: 'CP-010', ruta: '/ingresos', titulo: 'Ingresos', modulo: 'ingresos', tapar: (p) => [p.getByRole('main').locator('table')] },
  { caso: 'CP-012', ruta: '/consultation-types', titulo: 'Tipos de consulta', modulo: 'tipos_consulta' },
  { caso: 'CP-013', ruta: '/consultation-prices', titulo: 'Precios consulta', modulo: 'precios_consulta' },
  { caso: 'CP-009', ruta: '/equipo-medico', titulo: 'Equipo médico', modulo: 'equipo_medico', tapar: (p) => [p.getByRole('main').locator('table tbody')] },
  { caso: 'CP-014', ruta: '/formularios/atencion', titulo: 'Formularios de atención', modulo: 'formularios' },
  { caso: 'CP-024', ruta: '/formularios/cuestionarios', titulo: 'Cuestionario de atención', modulo: 'cuestionario' },
  { caso: 'CP-025', ruta: '/formularios/recetas-predeterminadas', titulo: 'Recetas predeterminadas', modulo: 'recetas' },
  { caso: 'CP-026', ruta: '/formularios/examenes-predeterminados', titulo: 'Exámenes predeterminados', modulo: 'examenes' },
];

test.describe('Configuración', () => {
  for (const s of SECCIONES) {
    test(`${s.caso} ${s.titulo} abre sin errores de servidor`, async ({ page, red }, info) => {
      await abrir(page, s.ruta, s.titulo);
      await page.waitForLoadState('networkidle').catch(() => {});
      await evidencia(page, info, s.modulo, 'seccion', s.tapar ? s.tapar(page) : []);
      const errores = red.peticiones.filter((p) => typeof p.estado === 'number' && p.estado >= 500);
      expect(errores, JSON.stringify(errores, null, 2)).toEqual([]);
    });
  }

  test('[HAL-031] El título de la pestaña coincide con el encabezado en Tipos y Precios de consulta', async ({ page }) => {
    const distintos: string[] = [];
    for (const [ruta, titulo] of [['/consultation-types', 'Tipos de consulta'], ['/consultation-prices', 'Precios consulta']]) {
      await abrir(page, ruta, titulo);
      const pestana = await page.title();
      // La convención de la app (CP-018) es «<Sección> | Medfull» con el mismo nombre del encabezado.
      if (pestana !== `${titulo} | Medfull`) distintos.push(`${ruta}: pestaña «${pestana}», encabezado «${titulo}»`);
    }
    expect(distintos).toEqual([]);
  });

  test('[HAL-048] Los botones de ícono de Recetas y Exámenes predeterminados tienen nombre accesible', async ({ page }, info) => {
    const sinNombre: string[] = [];
    let filas = 0;
    for (const [ruta, titulo] of [['/formularios/recetas-predeterminadas', 'Recetas predeterminadas'], ['/formularios/examenes-predeterminados', 'Exámenes predeterminados']]) {
      await abrir(page, ruta, titulo);
      const fila = page.getByRole('main').locator('tbody tr').first();
      if (!(await fila.count())) continue;
      filas++;
      // El árbol de accesibilidad de la fila: «- button» sin comillas = botón sin nombre (lo que anuncia un lector de pantalla).
      const arbol = await fila.ariaSnapshot();
      // Se deja en el reporte lo que ve un lector de pantalla y el HTML de los botones de la fila (sin datos personales: solo el nombre del grupo).
      const botonesHtml = await fila.locator('button').evaluateAll((bs) => bs.map((b) => b.outerHTML.replace(/<path[^>]*>/g, '').slice(0, 300)));
      info.annotations.push({ type: 'arbol-accesible', description: `${ruta}\n${arbol}` }, { type: 'botones-html', description: `${ruta}\n${botonesHtml.join('\n')}` });
      const anonimos = arbol.split('\n').filter((l) => /^\s*- button\s*(\[[^\]]*\])?\s*:?\s*$/.test(l)).length;
      if (anonimos) sinNombre.push(`${ruta}: ${anonimos} botones sin nombre en la primera fila`);
    }
    test.skip(filas === 0, 'La cuenta de prueba no tiene grupos en Recetas ni Exámenes: no hay filas que revisar.');
    expect(sinNombre, 'Botones de fila sin nombre accesible').toEqual([]);
  });
});
