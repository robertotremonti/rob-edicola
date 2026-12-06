import { randomBytes } from 'node:crypto';
import { existsSync } from 'node:fs';
import { defineConfig, devices } from '@playwright/test';

// E2E_DATABASE_URL anche dal .env, come per Vitest e Next (le variabili già impostate vincono)
if (existsSync('.env')) process.loadEnvFile('.env');

/**
 * Test end-to-end: avviano l'app (build di produzione) sul database dell'ambiente di test, ricaricato prima di
 * partire (tests/e2e/global-setup.ts). Il database deve finire con «_testenv».
 */
const DB = process.env.E2E_DATABASE_URL ?? 'postgres://localhost:5432/rob_edicola_testenv';
const PORT = 3200;
// una chiave nuova a ogni esecuzione: i dati di prova vengono ricaricati con la stessa
process.env.E2E_ENCRYPTION_KEY ??= randomBytes(32).toString('base64');

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: 'list',
  globalSetup: './tests/e2e/global-setup.ts',
  use: { baseURL: `http://localhost:${PORT}`, trace: 'off' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } } },
  ],
  webServer: {
    command: `npm run build && npm start`,
    url: `http://localhost:${PORT}/api/health`,
    reuseExistingServer: false,
    timeout: 240_000,
    env: {
      PORT: String(PORT),
      DATABASE_URL: DB,
      APP_ENCRYPTION_KEY: process.env.E2E_ENCRYPTION_KEY,
      APP_REGION: 'EU · Test',
      DEMO_MODE: '0',
      NEXT_TELEMETRY_DISABLED: '1',
    },
  },
});
