/**
 * Módulo: Configuración (menú del engranaje). Casos CP-007 a CP-010, CP-012 a CP-014 y CP-024 a CP-026.
 * Solo comprueba que cada sección abre con su título y sin errores de servidor; no edita nada.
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
});
