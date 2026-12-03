/**
 * Módulo: Servidor de identidad y configuración publicada (sin sesión). Agregado en IT-08.
 * Hallazgos HAL-041, HAL-046 y HAL-047 (controles SEG-1.x de identidad y SEG-4.x de encabezados).
 * Desde IT-12 también HAL-051: configuración de Sentry en el bundle (solo se lee el código público; nunca se envía nada a Sentry).
 *
 * Solo GET sin credenciales: descarga el bundle público, la página de registro y los metadatos OpenID.
 * Nunca imprime ni guarda el valor de un secreto: las pruebas solo informan si está presente.
 * No envía formularios ni pide tokens.
 */
import { testPublico as test, expect } from '../../fixtures';

const IDENTIDAD = 'https://dsalud-identity-prod.azurewebsites.net';

test.describe('Identidad', () => {
  test('[HAL-041] El bundle publicado no trae el secreto del cliente de identidad', async ({ request }) => {
    const html = await (await request.get('/')).text();
    const scripts = [...html.matchAll(/src="(\/assets\/[^"]+\.js)"/g)].map((m) => m[1]);
    expect(scripts.length, 'Scripts del index.html').toBeGreaterThan(0);
    const conSecreto: string[] = [];
    for (const s of scripts) {
      const js = await (await request.get(s)).text();
      // Solo se comprueba si la clave tiene un valor; el valor nunca se lee fuera de esta expresión.
      if (/identityClientSecret\s*:\s*["'`][^"'`]{8,}/.test(js)) conSecreto.push(s);
    }
    expect(conSecreto, 'Scripts que publican identityClientSecret con valor (valor no mostrado)').toEqual([]);
  });

  test('[HAL-046] El registro público del servidor de identidad no está expuesto', async ({ request }) => {
    const r = await request.get(`${IDENTIDAD}/Account/Register`, { maxRedirects: 0 });
    const html = r.status() === 200 ? await r.text() : '';
    const formularioPublico = /action=["']\/Account\/Register["']/i.test(html);
    expect(formularioPublico, `GET /Account/Register respondió ${r.status()} con el formulario de registro`).toBe(false);
  });

  test('[HAL-047] El servidor de identidad entrega encabezados de seguridad y no anuncia flujos desaconsejados', async ({ request }) => {
    const h = (await request.get(`${IDENTIDAD}/Account/Register`, { maxRedirects: 0 })).headers();
    const faltan: string[] = [];
    if (!/max-age=\d+/.test(h['strict-transport-security'] ?? '')) faltan.push('Strict-Transport-Security');
    if (!(h['content-security-policy'] ?? '')) faltan.push('Content-Security-Policy');
    if (h['x-powered-by']) faltan.push(`X-Powered-By presente (${h['x-powered-by']})`);
    const meta = await (await request.get(`${IDENTIDAD}/.well-known/openid-configuration`)).json();
    const desaconsejados = (meta.grant_types_supported ?? []).filter((g: string) => g === 'implicit' || g === 'password');
    if (desaconsejados.length) faltan.push(`grant_types_supported anuncia ${desaconsejados.join(' y ')}`);
    expect(faltan, 'Encabezados que faltan o sobran y flujos desaconsejados').toEqual([]);
  });

  // Desde IT-12 (build index-nzmrJDJm): el frontend de QA inicializa Sentry con environment "production",
  // envía métricas fijas de ejemplo en cada carga y graba una parte de las sesiones (Replay).
  test('[HAL-051] Sentry del frontend de QA no se identifica como producción ni envía métricas de ejemplo', async ({ request }) => {
    const html = await (await request.get('/')).text();
    const scripts = [...html.matchAll(/src="(\/assets\/[^"]+\.js)"/g)].map((m) => m[1]);
    const problemas: string[] = [];
    for (const s of scripts) {
      const js = await (await request.get(s)).text();
      const init = js.match(/dsn:"https:\/\/[^"]*sentry\.io\/\d+"[\s\S]{0,700}/);
      if (!init) continue;
      if (/environment:"production"/.test(init[0])) problemas.push(`${s}: Sentry.init con environment "production"`);
      const sesion = init[0].match(/replaysSessionSampleRate:([\d.]+)/);
      if (sesion && Number(sesion[1]) > 0) problemas.push(`${s}: Replay graba ${Number(sesion[1]) * 100} % de las sesiones`);
      for (const m of ['"button_click",1', '"page_load_time",150', '"response_time",200'])
        if (js.includes(m)) problemas.push(`${s}: métrica fija de ejemplo ${m}`);
    }
    expect(problemas, 'Configuración de Sentry en el bundle publicado').toEqual([]);
  });
});
