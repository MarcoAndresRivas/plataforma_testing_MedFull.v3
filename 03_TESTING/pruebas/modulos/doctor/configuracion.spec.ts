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
      if (!pestana.startsWith(titulo)) distintos.push(`${ruta}: pestaña «${pestana}», encabezado «${titulo}»`);
    }
    expect(distintos).toEqual([]);
  });

  test('[HAL-048] Los botones de ícono de Recetas y Exámenes predeterminados tienen nombre accesible', async ({ page }) => {
    const sinNombre: string[] = [];
    let botones = 0;
    for (const [ruta, titulo] of [['/formularios/recetas-predeterminadas', 'Recetas predeterminadas'], ['/formularios/examenes-predeterminados', 'Exámenes predeterminados']]) {
      await abrir(page, ruta, titulo);
      // Botones sin texto visible dentro del contenido (los de ícono de cada fila).
      const lista = page.getByRole('main').locator('button').filter({ hasNotText: /\S/ });
      const n = await lista.count();
      botones += n;
      for (let i = 0; i < n; i++) {
        const b = lista.nth(i);
        const nombre = ((await b.getAttribute('aria-label')) ?? (await b.getAttribute('title')) ?? '').trim();
        if (!nombre) sinNombre.push(`${ruta} botón ${i + 1}`);
      }
    }
    test.skip(botones === 0, 'La cuenta de prueba no tiene grupos en Recetas ni Exámenes: no hay botones de fila que revisar.');
    expect(sinNombre, 'Botones de ícono sin aria-label ni title').toEqual([]);
  });
});
