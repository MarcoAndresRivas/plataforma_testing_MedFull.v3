/**
 * Módulo: Seguridad (Guía de seguridad para desarrollo y revisión, docs/GUIA_SEGURIDAD_DESARROLLO.md) — sin sesión.
 * Casos CP-033 y CP-035; hallazgos HAL-032, HAL-034, HAL-035, HAL-036, HAL-037 y, desde IT-13, HAL-052 (controles SEG-2.4, SEG-4.1 a SEG-4.3).
 *
 * Solo GET y OPTIONS sin token, y una página abierta sin escribir ni enviar nada.
 * Las pruebas solo leen nombres y valores de encabezados públicos; no registran tokens ni cookies.
 */
import { testPublico as test, expect, evidencia } from '../../fixtures';

const API = 'https://dsaludprod.azure-api.net/admin/v2/api/Services?types=1';
const ORIGEN_AJENO = 'https://ejemplo-ajeno.com';
/** Duración de HSTS vigente en IT-05 (126 días). Reemplazar por la duración que acuerde el equipo. */
const HSTS_MINIMO = 10_886_400;

test.describe('Seguridad', () => {
  test('CP-033 HTTP redirige a HTTPS y el sitio entrega HSTS', async ({ request, baseURL }) => {
    const sinTls = await request.get(baseURL!.replace(/^https:/, 'http:') + '/', { maxRedirects: 0 });
    expect([301, 302, 307, 308], 'Respuesta por http://').toContain(sinTls.status());
    expect(sinTls.headers()['location'] ?? '').toMatch(/^https:\/\//);
    const hsts = (await request.get('/')).headers()['strict-transport-security'] ?? '';
    expect(hsts, 'Strict-Transport-Security').toMatch(/max-age=\d+/);
    expect(Number(/max-age=(\d+)/.exec(hsts)?.[1] ?? 0)).toBeGreaterThanOrEqual(HSTS_MINIMO);
  });

  test('CP-035 La API rechaza peticiones sin sesión', async ({ request }) => {
    const r = await request.get(API);
    expect(r.status()).toBe(401);
    expect(r.headers()['www-authenticate'] ?? '').toMatch(/Bearer/i);
  });

  test('[HAL-032] El HTML entrega Content-Security-Policy y prohíbe incrustar la app', async ({ request }) => {
    const h = (await request.get('/')).headers();
    const csp = h['content-security-policy'] ?? '';
    expect(csp, 'Content-Security-Policy efectiva (una política solo Report-Only no cuenta)').not.toBe('');
    expect(csp).toMatch(/(script-src|default-src)/);
    const sinFraming = /frame-ancestors/.test(csp) || /^(DENY|SAMEORIGIN)$/i.test(h['x-frame-options'] ?? '');
    expect(sinFraming, 'frame-ancestors en la CSP o X-Frame-Options').toBe(true);
  });

  test('[HAL-035] Los 404 y las respuestas del sitio traen nosniff', async ({ request }) => {
    const html = await (await request.get('/')).text();
    const script = /src="(\/assets\/[^"]+\.js)"/.exec(html)?.[1] ?? '/';
    const sinNosniff: string[] = [];
    for (const ruta of ['/', script, '/assets/no-existe.js']) {
      const r = await request.get(ruta, { maxRedirects: 0 });
      if ((r.headers()['x-content-type-options'] ?? '').toLowerCase() !== 'nosniff') sinNosniff.push(`${ruta} (${r.status()})`);
    }
    expect(sinNosniff, 'Respuestas del sitio sin X-Content-Type-Options: nosniff').toEqual([]);
  });

  // Desde IT-18: la parte de las APIs se separó de HAL-035 (prioridad baja).
  test('[HAL-057] Las respuestas de las APIs traen nosniff y HSTS y no exponen X-Powered-By', async ({ request }) => {
    const problemas: string[] = [];
    for (const ruta of [API, 'https://dsaludprod.azure-api.net/medfull/v2/api/no-existe']) {
      const r = await request.get(ruta, { maxRedirects: 0 });
      const h = r.headers();
      if ((h['x-content-type-options'] ?? '').toLowerCase() !== 'nosniff') problemas.push(`${ruta} sin nosniff (${r.status()})`);
      if (!/max-age=\d+/.test(h['strict-transport-security'] ?? '')) problemas.push(`${ruta} sin HSTS (${r.status()})`);
      if (h['x-powered-by']) problemas.push(`${ruta} expone X-Powered-By (${r.status()})`);
    }
    expect(problemas, 'Respuestas de las APIs sin los encabezados de seguridad').toEqual([]);
  });

  test('[HAL-034] La API no autoriza a un origen ajeno (CORS)', async ({ request }) => {
    const r = await request.fetch(API, {
      method: 'OPTIONS',
      headers: { Origin: ORIGEN_AJENO, 'Access-Control-Request-Method': 'GET', 'Access-Control-Request-Headers': 'authorization' },
    });
    const permitido = r.headers()['access-control-allow-origin'] ?? '';
    expect(permitido, 'Access-Control-Allow-Origin ante un origen ajeno').not.toBe('*');
    expect(permitido).not.toBe(ORIGEN_AJENO);
  });

  test('[HAL-036] Recuperar contraseña carga con reCAPTCHA y sin avisos de error (sin enviar)', async ({ page }, info) => {
    await page.goto('/auth/forgot-password');
    await expect(page.getByText('Recuperar contraseña', { exact: true }).first()).toBeVisible();
    const aviso = await page
      .getByText('No pudimos procesar tu solicitud')
      .waitFor({ state: 'visible', timeout: 5_000 })
      .then(() => true)
      .catch(() => false);
    await evidencia(page, info, 'recuperacion', 'pagina_recuperar_contrasena');
    expect(aviso, 'Aviso de error al abrir la página, sin haber enviado nada').toBe(false);
    await expect(page.locator('iframe[src*="recaptcha"]').first(), 'Widget de reCAPTCHA dibujado').toBeVisible();
    // Desde IT-10: el widget puede dibujarse y aun así quedar inservible si la clave no admite el dominio
    // («ERROR para el propietario del sitio: El dominio no es válido para la clave del sitio»).
    const textoWidget = (await page
      .frameLocator('iframe[title="reCAPTCHA"]')
      .locator('body')
      .innerText({ timeout: 10_000 })
      .catch(() => '')).replace(/\s+/g, ' ');
    expect(textoWidget, 'Mensaje de error dentro del widget de reCAPTCHA').not.toMatch(
      /propietario del sitio|site owner|no es v[aá]lido|invalid (domain|site key|key)/i,
    );
  });

  test('[HAL-037] index.html no trae restos de configuración de desarrollo', async ({ request }) => {
    const html = await (await request.get('/')).text();
    expect(html).not.toMatch(/http-equiv=["']Access-Control-Allow-Origin/i);
    expect(html).not.toMatch(/localhost/i);
  });

  // Desde IT-13 (build index-BzsN5qPE): la CSP nueva no incluye en connect-src todos los servicios que usa la app.
  // Lee del bundle público los hosts configurados (communicationUrl, notificationUrl, signalrUrl y el dsn de Sentry)
  // y comprueba que connect-src los permita. Un comodín «https://*.dominio» no cubre el dominio sin subdominio.
  test('[HAL-052] La CSP permite conectarse a todos los servicios que usa la app', async ({ request }) => {
    const respuesta = await request.get('/');
    const csp = respuesta.headers()['content-security-policy'] ?? '';
    test.skip(csp === '', 'Sin CSP efectiva: lo cubre [HAL-032]');
    const directiva = (nombre: string) => csp.split(';').map((d) => d.trim().split(/\s+/)).find((d) => d[0] === nombre)?.slice(1);
    const fuentes = directiva('connect-src') ?? directiva('default-src') ?? [];
    const permite = (origen: string) => {
      const u = new URL(origen);
      return fuentes.some((f) => {
        if (f === '*') return true;
        const m = /^(https?:|wss?:)?\/\/(\*\.)?([^/:]+)/.exec(f);
        if (!m) return false;
        if (m[1] && m[1] !== u.protocol) return false;
        return m[2] ? u.hostname.endsWith('.' + m[3]) : u.hostname === m[3];
      });
    };
    const html = await respuesta.text();
    const scripts = [...html.matchAll(/src="(\/assets\/[^"]+\.js)"/g)].map((m) => m[1]);
    const requeridos = new Set<string>();
    for (const s of scripts) {
      const js = await (await request.get(s)).text();
      for (const m of js.matchAll(/(communicationUrl|notificationUrl|signalrUrl):"(?:https?:\/\/)?([^"/]+)/g)) requeridos.add(`https://${m[2]}`);
      for (const m of js.matchAll(/dsn:"https:\/\/[^@"]+@([^/"]+)\//g)) requeridos.add(`https://${m[1]}`);
    }
    expect(requeridos.size, 'Servicios configurados en el bundle').toBeGreaterThan(0);
    const bloqueados = [...requeridos].filter((o) => !permite(o));
    expect(bloqueados, 'Servicios de la app que connect-src bloquea').toEqual([]);
  });
});
