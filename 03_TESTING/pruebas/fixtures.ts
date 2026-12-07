/**
 * Utilidades compartidas por todos los módulos de prueba.
 *
 * - `test`          → página con la sesión del médico (de .auth/doctor.json).
 * - `testPublico`   → página sin sesión (login).
 * - `red`           → registra peticiones, respuestas fallidas y errores de consola de cada prueba
 *                     y los adjunta al reporte (red.json).
 * - `evidencia()`   → guarda una captura en el reporte y, si se define ITERACION, también en
 *                     ../evidencias/EV-<ITERACION>-<MODULO>-NN_<descripcion>.png, con los datos
 *                     personales tapados (máscara).
 *
 * - `testEscritura` → desde IT-13, página con la sesión del médico para el proyecto «escrituras» (solo con
 *                     QA_ESCRITURAS=1): permite escribir en los backends de prueba, corta toda escritura a
 *                     producción (/medfull/v2) y registra cada escritura en resultados/escrituras.jsonl.
 *
 * Regla del proyecto: los proyectos publico, doctor y facilitador son solo lectura. Ninguna de sus pruebas presiona
 * Guardar, Eliminar, Reagendar ni Cancelar hora. Las escrituras viven solo en modulos/escrituras, con datos
 * «PRUEBA QA <ITERACION>» que la misma prueba borra o restaura.
 */
import { test as base, expect, type Page, type Locator, type TestInfo } from '@playwright/test';
import { appendFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

export { expect };
export type { Page, Locator };

const CARPETA_EVIDENCIAS = path.join(__dirname, '..', 'evidencias');
/** Hosts de la aplicación y de sus backends: la salvaguarda de solo lectura vigila las escrituras a estos. */
const HOSTS_MEDFULL = /azure-api\.net|azurewebsites\.net|azurestaticapps\.net/;

export type Peticion = { metodo: string; url: string; estado: number | 'FALLÓ'; error?: string };
export type Red = { peticiones: Peticion[]; erroresConsola: string[] };

type Fixtures = { red: Red };
export type Opciones = { perfil: 'doctor' | 'facilitador' };

function leerSesion(perfil: string): string | null {
  const archivo = path.join(__dirname, '.auth', `${perfil}.json`);
  if (!existsSync(archivo)) return null;
  try {
    return JSON.parse(readFileSync(archivo, 'utf-8')).authState ?? null;
  } catch {
    return null;
  }
}

const conRed = base.extend<Fixtures>({
  red: async ({ page }, use, testInfo) => {
    const red: Red = { peticiones: [], erroresConsola: [] };
    page.on('response', (r) => {
      const t = r.request().resourceType();
      if (t === 'xhr' || t === 'fetch' || r.status() >= 400)
        red.peticiones.push({ metodo: r.request().method(), url: r.url(), estado: r.status() });
    });
    page.on('requestfailed', (q) =>
      red.peticiones.push({ metodo: q.method(), url: q.url(), estado: 'FALLÓ', error: q.failure()?.errorText }),
    );
    page.on('console', (m) => {
      if (m.type() === 'error') red.erroresConsola.push(m.text());
    });
    await use(red);
    await testInfo.attach('red.json', {
      body: JSON.stringify(red, null, 2),
      contentType: 'application/json',
    });
    // Salvaguarda de solo lectura: ninguna prueba debe escribir en el backend de Medfull.
    // Solo cuentan los hosts de Medfull (las peticiones propias de reCAPTCHA o de Google no son escrituras de la app).
    const escrituras = red.peticiones.filter(
      (p) =>
        ['POST', 'PUT', 'PATCH', 'DELETE'].includes(p.metodo) &&
        HOSTS_MEDFULL.test(p.url) &&
        !p.url.includes('/identity/connect/'),
    );
    expect(escrituras, 'La prueba hizo peticiones de escritura (debe ser solo lectura)').toEqual([]);
  },
});

export const testPublico = conRed;

/** Perfil de la sesión: lo fija cada proyecto en playwright.config.ts (doctor o facilitador). */
export const test = conRed.extend<Opciones>({
  perfil: ['doctor', { option: true }],
  page: async ({ page, perfil }, use, testInfo) => {
    const authState = leerSesion(perfil);
    testInfo.skip(!authState, `Falta la sesión: corre "npm run login${perfil === 'doctor' ? '' : ':' + perfil}".`);
    await page.addInitScript((valor) => {
      if (!sessionStorage.getItem('authState')) sessionStorage.setItem('authState', valor as string);
    }, authState);
    await use(page);
  },
});

/** Escrituras a producción: siempre se cortan, en todos los proyectos. */
const PRODUCCION = /azure-api\.net\/medfull\/v2\//;
export type Escritura = { metodo: string; url: string; estado: number | 'CORTADA' | 'FALLÓ' };
type FixturesEscritura = { escrituras: Escritura[] };

/**
 * Desde IT-13. Página con la sesión del médico que SÍ puede escribir en los backends de prueba.
 * - Corta (abort) cualquier POST/PUT/PATCH/DELETE a producción (/medfull/v2) y la prueba falla si hubo alguno.
 * - Registra cada escritura (método, url sin ids, estado) en el reporte y en resultados/escrituras.jsonl,
 *   que es la base del registro EV-<IT>-ESCRITURAS-01.
 * - Responde «Cancelar» a cualquier diálogo nativo (confirm/alert) y lo anota: HAL-049 pide que no existan.
 */
export const testEscritura = base.extend<FixturesEscritura & Opciones & { dialogosNativos: string[] }>({
  perfil: ['doctor', { option: true }],
  dialogosNativos: async ({}, use) => { await use([]); },
  escrituras: async ({}, use) => { await use([]); },
  page: async ({ page, perfil, escrituras, dialogosNativos }, use, testInfo) => {
    testInfo.skip(process.env.QA_ESCRITURAS !== '1', 'Escrituras desactivadas: usa ejecutar_pruebas.ps1 -Escrituras');
    const authState = leerSesion(perfil);
    testInfo.skip(!authState, `Falta la sesión: corre "npm run login".`);
    await page.addInitScript((valor) => {
      if (!sessionStorage.getItem('authState')) sessionStorage.setItem('authState', valor as string);
    }, authState);
    const sinIds = (u: string) => u.replace(/[0-9a-f]{8}-[0-9a-f-]{27}/gi, '{id}');
    await page.route(PRODUCCION, (r) => {
      if (r.request().method() === 'GET') return r.continue();
      escrituras.push({ metodo: r.request().method(), url: sinIds(r.request().url()), estado: 'CORTADA' });
      return r.abort();
    });
    page.on('response', (r) => {
      const q = r.request();
      if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(q.method()) && HOSTS_MEDFULL.test(q.url()) && !q.url().includes('/identity/connect/'))
        escrituras.push({ metodo: q.method(), url: sinIds(q.url()), estado: r.status() });
    });
    page.on('dialog', (d) => { dialogosNativos.push(`${d.type()}: ${d.message().slice(0, 80)}`); d.dismiss().catch(() => {}); });
    await use(page);
    await testInfo.attach('escrituras.json', { body: JSON.stringify(escrituras, null, 2), contentType: 'application/json' });
    const dir = path.join(__dirname, 'resultados');
    mkdirSync(dir, { recursive: true });
    // Una sola escritura al archivo por prueba, con id de la prueba, número de orden y hora: registro_escrituras.py
    // descarta líneas repetidas (en el cierre de IT-13 el registro de HAL-049 quedó duplicado).
    const hora = new Date().toISOString();
    const lineas = escrituras.map((e, n) => JSON.stringify({ iteracion: process.env.ITERACION ?? '', prueba: testInfo.title, id: testInfo.testId, n, hora, ...e }));
    if (lineas.length) appendFileSync(path.join(dir, 'escrituras.jsonl'), lineas.join('\n') + '\n');
    const aProduccion = escrituras.filter((e) => e.estado === 'CORTADA');
    expect(aProduccion, 'Intentos de escritura a producción (/medfull/v2), cortados por la salvaguarda').toEqual([]);
  },
});

/** Marca de los datos de prueba: «PRUEBA QA IT-13». */
export const marcaQA = () => `PRUEBA QA ${process.env.ITERACION ?? 'SIN-IT'}`;

/** Abre una ruta por URL y espera el título principal de la sección y el fin de la carga de datos. */
export async function abrir(page: Page, ruta: string, titulo?: string | RegExp) {
  await page.goto(ruta);
  if (titulo) await expect(page.getByRole('main').getByRole('heading', { name: titulo }).first()).toBeVisible();
  // Si la sesión venció, la app vuelve al login.
  expect(page.url(), 'La sesión venció: corre "npm run login" de nuevo').not.toContain('/auth/login');
  await page.waitForLoadState('networkidle').catch(() => {});
}

/**
 * Entra a una sección como lo hace el usuario: desde el Dashboard, con el ícono de la barra lateral.
 * Así se carga también el panel lateral de la sección (al abrir por URL, el panel queda en la sección anterior: HAL-020).
 * Íconos de la barra (por su nombre accesible, desde el build index-C8kCgWpM): Dashboard, Chat, Agenda, Disponibilidad, Configuración.
 * Se buscan por nombre y no por posición: el facilitador ganó el ícono Dashboard en IT-06 y corrió las posiciones.
 */
const ICONOS_MEDICO: Record<string, string> = { '/dashboard': 'Dashboard', '/chat': 'Chat', '/agenda': 'Agenda', '/calendar': 'Disponibilidad' };
/** Petición que cada sección hace al abrirse: se espera para no terminar la prueba antes de que cargue. */
const PETICION_SECCION: Record<string, RegExp> = {
  '/agenda': /Appointment\/Scheduler/,
  '/calendar': /\/Availabilities\?/,
  '/chat': /\/Chat\/User\//,
};
/** Ícono de la barra lateral por su nombre accesible (aria-label). */
export function iconoBarra(page: Page, nombre: string) {
  return page.getByRole('complementary').first().getByRole('button', { name: nombre, exact: true });
}

export async function entrar(page: Page, ruta: keyof typeof ICONOS_MEDICO, titulo: string | RegExp) {
  await abrir(page, '/dashboard', '¡Bienvenido a Medfull!');
  const carga = PETICION_SECCION[ruta]
    ? page.waitForRequest((q) => PETICION_SECCION[ruta].test(q.url()), { timeout: 15_000 }).catch(() => null)
    : Promise.resolve(null);
  await iconoBarra(page, ICONOS_MEDICO[ruta]).click();
  await carga;
  await expect(page).toHaveURL(new RegExp(`${ruta}$`));
  await expect(page.getByRole('main').getByRole('heading', { name: titulo }).first()).toBeVisible();
  await page.waitForTimeout(500);
  await page.waitForLoadState('networkidle').catch(() => {});
}

/** Espera a que el calendario dibuje sus eventos (o confirma que no hay). */
export async function esperarEventos(page: Page, ms = 8000) {
  await page.locator('.sx__event').first().waitFor({ state: 'visible', timeout: ms }).catch(() => {});
}

/**
 * Desde IT-10: si la semana actual no tiene horas agendadas, retrocede semana a semana (hasta `semanas`)
 * con «Período anterior» hasta encontrar alguna. Solo navega: no abre ni modifica horas.
 * Devuelve cuántas semanas retrocedió, o -1 si no encontró horas.
 */
export async function buscarSemanaConHoras(page: Page, semanas = 4): Promise<number> {
  await esperarEventos(page);
  for (let s = 0; s <= semanas; s++) {
    if ((await page.locator('.sx__event').count()) > 0) return s;
    if (s === semanas) break;
    await page.getByRole('main').getByRole('button', { name: 'Período anterior' }).click();
    await esperarEventos(page, 5000);
  }
  return -1;
}

const contadores = new Map<string, number>();

/** Captura de evidencia. `tapar` recibe localizadores con datos personales (nombres, RUT, correos). */
export async function evidencia(
  page: Page,
  testInfo: TestInfo,
  modulo: string,
  descripcion: string,
  tapar: Locator[] = [],
) {
  // «IT-06» o «IT06» dan el mismo prefijo: EV-IT06-… (convención de las evidencias).
  const it = process.env.ITERACION?.replace(/^IT-?/i, 'IT');
  const n = (contadores.get(modulo) ?? 0) + 1;
  contadores.set(modulo, n);
  const nombre = `EV-${it ?? 'SIN-IT'}-${modulo.toUpperCase()}-${String(n).padStart(2, '0')}_${descripcion}.png`;
  const opciones = { mask: tapar, maskColor: '#282828', animations: 'disabled' as const };
  const buffer = await page.screenshot(opciones);
  await testInfo.attach(nombre, { body: buffer, contentType: 'image/png' });
  if (it) {
    mkdirSync(CARPETA_EVIDENCIAS, { recursive: true });
    await page.screenshot({ ...opciones, path: path.join(CARPETA_EVIDENCIAS, nombre) });
  }
}

/** Datos personales visibles en la app que siempre se tapan en las evidencias. */
export const datosPersonales = (page: Page): Locator[] => [
  page.locator('.sx__event').filter({ hasNotText: /^\s*\d{2}:\d{2} - \d{2}:\d{2}\s*$/ }), // horas agendadas (nombre del paciente)
  page.getByRole('dialog').locator('p'), // nombre y RUT en el panel de una hora
  page.getByRole('dialog').locator('[data-slot="avatar"]'),
  page.getByRole('menu').getByText(/@/), // correo en el menú de usuario
  page.getByRole('textbox', { name: 'Correo electrónico' }),
  page.getByRole('textbox', { name: 'Contraseña' }),
  page.locator('.mc-item'), // pacientes del panel lateral de la Agenda («Pacientes hoy»), desde IT-06
];
