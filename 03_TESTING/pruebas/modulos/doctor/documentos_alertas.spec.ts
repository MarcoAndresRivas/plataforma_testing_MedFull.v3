/** Módulo: Documentos (/documents) y Alertas (/alerts). Caso CP-023. */
import { test, expect, abrir, entrar, evidencia } from '../../fixtures';

test.describe('Documentos y Alertas', () => {
  test('CP-023 Documentos y Alertas cargan (contenido o estado vacío)', async ({ page }, info) => {
    await abrir(page, '/documents', 'Documentos');
    await evidencia(page, info, 'documentos', 'documentos');
    await abrir(page, '/alerts', 'Alertas');
    await evidencia(page, info, 'alertas', 'alertas');
  });

  test('[HAL-020] El panel lateral corresponde a la sección activa', async ({ page }) => {
    await entrar(page, '/agenda', 'Agenda');
    await abrir(page, '/documents', 'Documentos');
    const tituloPanel = page.getByRole('complementary').nth(1).locator('div').first();
    await expect(tituloPanel).not.toContainText('Pacientes hoy');
  });
});
