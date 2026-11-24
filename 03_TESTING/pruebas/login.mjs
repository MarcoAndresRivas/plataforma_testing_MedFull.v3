// Guarda la sesión del médico para que las pruebas no necesiten la contraseña.
//
// Uso:  npm run login
// 1) Se abre un Chromium en la página de login.
// 2) Ingresas TÚ con la cuenta de prueba del médico (el script no escribe ni lee la contraseña).
// 3) Cuando sales del login, el script copia la sesión (sessionStorage.authState)
//    a .auth/doctor.json y cierra el navegador. La sesión dura 24 horas.
//
// .auth/ está en .gitignore: nunca se sube al repositorio.
import { chromium } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';

const BASE_URL = process.env.BASE_URL ?? 'https://proud-river-0dbcd9e0f.5.azurestaticapps.net';
const PERFIL = process.argv[2] ?? 'doctor';

const browser = await chromium.launch({ headless: false });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
await page.goto(`${BASE_URL}/auth/login`);
console.log(`Ingresa con la cuenta de prueba del perfil "${PERFIL}" en la ventana que se abrió (tienes 5 minutos)…`);

await page.waitForURL((u) => !u.pathname.startsWith('/auth'), { timeout: 5 * 60_000 });
await page.waitForFunction(() => !!sessionStorage.getItem('authState'), null, { timeout: 30_000 });
const authState = await page.evaluate(() => sessionStorage.getItem('authState'));

mkdirSync('.auth', { recursive: true });
writeFileSync(`.auth/${PERFIL}.json`, JSON.stringify({ authState, guardado: new Date().toISOString() }, null, 2));
console.log(`Sesión guardada en .auth/${PERFIL}.json. Ya puedes correr: npm test`);
await browser.close();
