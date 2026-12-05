// Esecuzione comune degli script che ricaricano i dati (ambiente di test e demo).
import { fileURLToPath } from 'node:url';
import pg from 'pg';
import { SecretBox } from '../src/lib/crypto.ts';
import { poolConfig } from '../src/lib/db-config.ts';
import { migrate } from '../src/lib/migrator.ts';
import { guardDatabase, reseed, type SeedData } from '../src/lib/seed.ts';

export async function runSeed(label: string, data: SeedData, suffixes: string[]): Promise<void> {
  const client = new pg.Client(poolConfig(process.env.DATABASE_URL, process.env.DATABASE_CA_CERT));
  try {
    await client.connect();
    const name = await guardDatabase(client, suffixes);
    const box = SecretBox.fromEnv();
    await migrate(client, fileURLToPath(new URL('../migrations/', import.meta.url)), console.log);
    await reseed(client, data, box);
    const { rows } = await client.query<{ folders: number; feeds: number; articles: number }>(
      `SELECT (SELECT count(*)::int FROM folder) AS folders, (SELECT count(*)::int FROM feed) AS feeds,
              (SELECT count(*)::int FROM article) AS articles`,
    );
    const c = rows[0];
    console.log(`${label} nel database «${name}»: ${c.folders} cartelle, ${c.feeds} feed, ${c.articles} notizie.`);
  } catch (err) {
    console.error((err as Error).message);
    process.exitCode = 1;
  } finally {
    await client.end();
  }
}
