import { fileURLToPath } from 'node:url';
import pg from 'pg';
import { poolConfig } from '@/lib/db-config.ts';

/**
 * Database dei test di integrazione: TEST_DATABASE_URL, il cui nome deve finire con «_test» perché viene svuotato.
 * Senza la variabile i test di integrazione si saltano (e lo dicono).
 */
export const TEST_URL = process.env.TEST_DATABASE_URL;
export const hasDb = Boolean(TEST_URL);
if (!hasDb) console.warn('[integrazione] TEST_DATABASE_URL non impostata: test di integrazione saltati.');

export const MIGRATIONS = fileURLToPath(new URL('../../migrations/', import.meta.url));

export async function freshClient(): Promise<pg.Client> {
  const client = new pg.Client(poolConfig(TEST_URL));
  await client.connect();
  const { rows } = await client.query<{ name: string }>('SELECT current_database() AS name');
  if (!rows[0].name.endsWith('_test')) {
    await client.end();
    throw new Error(`TEST_DATABASE_URL deve indicare un database che finisce con _test (è «${rows[0].name}»).`);
  }
  return client;
}

/** Cancella tutto lo schema public: ogni file di test parte da un database vuoto. */
export async function resetSchema(client: pg.ClientBase): Promise<void> {
  await client.query('DROP SCHEMA public CASCADE');
  await client.query('CREATE SCHEMA public');
}
