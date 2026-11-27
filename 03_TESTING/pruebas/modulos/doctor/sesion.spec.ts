/**
 * Módulo: sesión en el navegador (guía de seguridad, sección 3, control SEG-3.3). Caso CP-038.
 *
 * Hoy la app guarda toda la sesión en sessionStorage.authState (HAL-033). Cuando se corrija
 * (refresh token en una cookie HttpOnly o en un backend-for-frontend), login.mjs y fixtures.ts
 * tendrán que guardar e inyectar la sesión con el mecanismo nuevo.
 * La prueba solo informa nombres de campos; nunca imprime valores.
 */
import { test, expect, abrir } from '../../fixtures';

const CAMPOS_PROHIBIDOS = ['refreshToken', '"IC"', '"BirthDate"'];

test.describe('Sesión', () => {
  test('CP-038 [HAL-033] El almacenamiento del navegador no guarda el refresh token ni datos personales', async ({ page }) => {
    await abrir(page, '/dashboard', '¡Bienvenido a Medfull!');
    const almacenado = await page.evaluate(() => {
      const leer = (s: Storage) => Array.from({ length: s.length }, (_, i) => s.getItem(s.key(i) ?? '') ?? '').join('\n');
      return leer(sessionStorage) + '\n' + leer(localStorage);
    });
    const encontrados = CAMPOS_PROHIBIDOS.filter((campo) => almacenado.includes(campo));
    expect(encontrados, 'Campos legibles por scripts en sessionStorage o localStorage').toEqual([]);
  });
});
