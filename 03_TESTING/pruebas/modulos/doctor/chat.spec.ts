/** Módulo: Chat (/chat). Caso CP-022. No se envían mensajes. */
import { test, expect, entrar, evidencia } from '../../fixtures';

test.describe('Chat', () => {
  test('CP-022 El Chat muestra las pestañas Chat y Grupos', async ({ page }, info) => {
    await entrar(page, '/chat', 'Chat');
    const panel = page.getByRole('complementary').nth(1);
    await expect(panel.getByRole('tab', { name: 'Chat' })).toBeVisible();
    await expect(panel.getByRole('tab', { name: 'Grupos' })).toBeVisible();
    await evidencia(page, info, 'chat', 'chat');
  });

  test('[HAL-012] Las conversaciones cargan y el servicio de chat responde', async ({ page, red }) => {
    test.skip(true, 'HAL-012: el equipo acepta que el Chat no está disponible en QA (25/11/2026). Reactivar en un ambiente con servicio de chat.');
    await entrar(page, '/chat', 'Chat');
    await page.waitForTimeout(3000);
    await expect(page.getByText('No se pudieron recuperar las conversaciones.').first()).toBeHidden();
    const fallidas = red.peticiones.filter((p) => /\/Chat\//.test(p.url) && (p.estado === 'FALLÓ' || (p.estado as number) >= 400));
    expect(fallidas, JSON.stringify(fallidas, null, 2)).toEqual([]);
  });
});
