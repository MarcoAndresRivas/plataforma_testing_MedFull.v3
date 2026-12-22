/** Módulo: Login (/auth/login) — sin sesión. Casos CP-001 y CP-005. */
import { testPublico as test, expect, evidencia, datosPersonales } from '../../fixtures';

test.describe('Login', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/auth/login');
    await expect(page.getByRole('heading', { name: 'Bienvenido' })).toBeVisible();
  });

  test('CP-001 La página de login carga con sus textos traducidos', async ({ page, red }, info) => {
    await expect(page).toHaveTitle('Bienvenido | Medfull');
    await expect(page.getByRole('textbox', { name: 'Correo electrónico' })).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Contraseña' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Iniciar sesión' })).toBeVisible();
    await expect(page.getByRole('link', { name: '¿Olvidaste tu contraseña?' })).toHaveAttribute('href', '/auth/forgot-password');
    await expect(page.locator('body')).not.toContainText(/login\.\w+/); // claves i18n sin traducir
    await evidencia(page, info, 'login', 'pagina_login', datosPersonales(page));
  });

  test('CP-005 El enlace de soporte abre un correo a soporte', async ({ page }) => {
    await expect(page.getByRole('link', { name: /soporte@/ })).toHaveAttribute('href', /^mailto:soporte@/);
  });

  // HAL-010: corregido y verificado en IT-19 (22/12/2026, build index-7Yhf3HjR); el login ya no precarga credenciales.
  // Prueba reactivada: debe pasar (login vacío).
  test('[HAL-010] El formulario no viene relleno con credenciales', async ({ page }) => {
    await expect(page.getByRole('textbox', { name: 'Correo electrónico' })).toHaveValue('');
    await expect(page.getByRole('textbox', { name: 'Contraseña' })).toHaveValue('');
  });
});
