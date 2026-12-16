/**
 * Módulo: sesión en el navegador (guía de seguridad, sección 3, control SEG-3.3). Caso CP-038.
 *
 * Hoy la app guarda toda la sesión en sessionStorage.authState (HAL-033). Cuando se corrija
 * (refresh token en una cookie HttpOnly o en un backend-for-frontend), login.mjs y fixtures.ts
 * tendrán que guardar e inyectar la sesión con el mecanismo nuevo.
 * La prueba solo informa nombres de campos; nunca imprime valores.
 *
 * Desde IT-16 (HAL-054): con la sesión abierta sin pedir recordarla (remember = false), la app también copiaba la sesión completa en
 * localStorage (el código escribe localStorage.authState en cada cambio del estado, sin mirar `remember`). La copia
 * aparece al abrir /perfil (la fixture inyecta la sesión solo en sessionStorage, así que la prueba es significativa).
 * El encabezado de /perfil es «Información personal» (la primera versión esperaba «Perfil» y falló por eso en la corrida de IT-15).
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
  // Desde IT-16. Medido a mano con el build del 11/12: con remember=false, /perfil deja authState en localStorage
  // (accessToken, refreshToken e IC); /agenda no. Si la sesión de prueba se guardó con remember = true, la copia es lo esperado.
  test('CP-038 [HAL-054] Si la sesión no se recuerda (remember = false), no se copia a localStorage', async ({ page }) => {
    await abrir(page, '/perfil', 'Información personal');
    await page.waitForTimeout(1500);
    const estado = await page.evaluate(() => {
      let remember: unknown = null;
      try { remember = JSON.parse(sessionStorage.getItem('authState') ?? '{}').remember; } catch { /* sin sesión legible */ }
      return { remember, enLocalStorage: localStorage.getItem('authState') !== null };
    });
    test.skip(estado.remember === true, 'La sesión de prueba se abrió con remember = true: la copia en localStorage es lo esperado');
    expect(estado.enLocalStorage, 'localStorage.authState existe aunque la sesión no se pidió recordar (la sesión sobreviviría al cierre del navegador)').toBe(false);
  });
});
