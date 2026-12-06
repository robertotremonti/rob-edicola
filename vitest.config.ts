import { fileURLToPath } from 'node:url';
import { loadEnv } from 'vite';
import { defineConfig } from 'vitest/config';

export default defineConfig(({ mode }) => ({
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  test: {
    include: ['tests/unit/**/*.test.ts', 'tests/integration/**/*.test.ts'],
    environment: 'node',
    // i test di integrazione condividono un database: uno alla volta
    fileParallelism: false,
    // .env (TEST_DATABASE_URL) più le variabili già impostate, che vincono
    env: { ...loadEnv(mode, process.cwd(), ''), ...process.env, TZ: 'UTC' } as Record<string, string>,
  },
}));
