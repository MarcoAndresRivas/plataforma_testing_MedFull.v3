import { defineConfig } from '@playwright/test';
import type { Opciones } from './fixtures';

/**
 * Configuración de la suite de pruebas de MedFull.v2 (Medfull Profesionales en proud-river).
 *
 * - Proyectos publico, doctor y facilitador: solo lectura. Las pruebas abren pantallas y diálogos y los cancelan; nunca guardan.
 * - Proyecto escrituras (desde IT-13): solo existe con QA_ESCRITURAS=1 (ejecutar_pruebas.ps1 -Escrituras). Escribe con
 *   datos «PRUEBA QA <ITERACION>» en los backends de prueba, los borra o restaura y corta toda escritura a producción.
 * - Proyectos: publico (login), doctor y facilitador. Cada perfil usa su sesión en .auth/<perfil>.json
 *   (se crean con `npm run login` y `npm run login:facilitador`).
 * - ITERACION (variable de entorno) define el prefijo de las evidencias: EV-IT03-…
 */
export default defineConfig<Opciones>({
  testDir: './modulos',
  timeout: 45_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [
    ['list'],
    ['html', { outputFolder: 'reporte', open: 'never' }],
    ['json', { outputFile: 'resultados/resultados.json' }],
  ],
  outputDir: 'resultados/artefactos',
  use: {
    baseURL: process.env.BASE_URL ?? 'https://proud-river-0dbcd9e0f.5.azurestaticapps.net',
    viewport: { width: 1920, height: 945 },
    locale: 'es-CL',
    timezoneId: 'America/Santiago',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    browserName: 'chromium',
  },
  projects: [
    { name: 'publico', testDir: './modulos/publico' },
    { name: 'doctor', testDir: './modulos/doctor', use: { perfil: 'doctor' } },
    { name: 'facilitador', testDir: './modulos/facilitador', use: { perfil: 'facilitador' } },
    ...(process.env.QA_ESCRITURAS === '1'
      ? [{ name: 'escrituras', testDir: './modulos/escrituras', use: { perfil: 'doctor' as const } }]
      : []),
  ],
});
