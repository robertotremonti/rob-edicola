import { execFileSync } from 'node:child_process';

// Ricarica l'ambiente di test (stessa chiave del server) prima dei test end-to-end.
export default function globalSetup() {
  execFileSync(process.execPath, ['scripts/test-env.ts'], {
    stdio: 'inherit',
    env: {
      ...process.env,
      DATABASE_URL: process.env.E2E_DATABASE_URL ?? 'postgres://localhost:5432/rob_edicola_testenv',
      APP_ENCRYPTION_KEY: process.env.E2E_ENCRYPTION_KEY,
    },
  });
}
