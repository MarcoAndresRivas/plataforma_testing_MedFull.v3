/** Módulo: Dashboard del médico (/dashboard). Caso CP-006. */
import { test, expect, abrir, evidencia } from '../../fixtures';

test.describe('Dashboard', () => {
  test('CP-006 El dashboard muestra las tarjetas Disponibilidad y Agenda', async ({ page }, info) => {
    await abrir(page, '/dashboard', '¡Bienvenido a Medfull!');
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { name: 'Disponibilidad' })).toBeVisible();
    await expect(main.getByRole('heading', { name: 'Agenda' })).toBeVisible();
    await expect(main.getByText('Total')).toBeVisible();
    await expect(main.getByText('Nuevos')).toBeVisible();
    await evidencia(page, info, 'dashboard', 'tarjetas');
  });

  test('CP-006 «Ver Disponibilidad» lleva a /calendar y «Ver Agenda» a /agenda', async ({ page }) => {
    await abrir(page, '/dashboard', '¡Bienvenido a Medfull!');
    await page.getByRole('button', { name: 'Ver Disponibilidad' }).click();
    await expect(page).toHaveURL(/\/calendar$/);
    await abrir(page, '/dashboard', '¡Bienvenido a Medfull!');
    await page.getByRole('button', { name: 'Ver Agenda' }).click();
    await expect(page).toHaveURL(/\/agenda$/);
  });

  test('[HAL-014] La lista de horas no dice «Últimas» si muestra horas futuras', async ({ page }) => {
    await abrir(page, '/dashboard', '¡Bienvenido a Medfull!');
    await expect(page.getByRole('main').getByText('Últimas Agendadas:')).toHaveCount(0);
  });
});
