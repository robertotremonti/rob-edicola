import { randomBytes } from 'node:crypto';
import type pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { demoData } from '@/data/demo.ts';
import { testEnvData } from '@/data/test-env.ts';
import { SecretBox } from '@/lib/crypto.ts';
import { migrate } from '@/lib/migrator.ts';
import { guardDatabase, reseed } from '@/lib/seed.ts';
import { MIGRATIONS, TEST_URL, freshClient, hasDb, resetSchema } from './helpers.ts';

const box = new SecretBox(randomBytes(32));
const now = new Date('2026-12-05T15:00:00Z');

async function counts(client: pg.ClientBase) {
  const { rows } = await client.query<{ folders: number; feeds: number; articles: number }>(
    `SELECT (SELECT count(*)::int FROM folder) AS folders, (SELECT count(*)::int FROM feed) AS feeds,
            (SELECT count(*)::int FROM article) AS articles`,
  );
  return rows[0];
}

describe.skipIf(!hasDb)('dati della demo e dell’ambiente di test', () => {
  let client: pg.Client;
  beforeAll(async () => {
    client = await freshClient();
    await resetSchema(client);
    await migrate(client, MIGRATIONS);
  });
  afterAll(async () => {
    await client?.end();
  });

  it('gli script cancellano solo database con il nome giusto', async () => {
    await expect(guardDatabase(client, ['_demo'])).rejects.toThrow('non è un database _demo');
    await expect(guardDatabase(client, ['_test'])).resolves.toMatch(/_test$/);
  });

  it('la demo si ricarica senza duplicare', async () => {
    await reseed(client, demoData, box, now);
    const first = await counts(client);
    await reseed(client, demoData, box, now);
    expect(await counts(client)).toEqual(first);
    expect(first).toEqual({ folders: 3, feeds: 8, articles: 24 });
  });

  it('l’ambiente di test si ricarica senza duplicare e contiene i casi limite', async () => {
    await reseed(client, testEnvData, box, now);
    const first = await counts(client);
    await reseed(client, testEnvData, box, now);
    expect(await counts(client)).toEqual(first);

    const { rows: statuses } = await client.query<{ status: string }>('SELECT DISTINCT status::text FROM feed ORDER BY 1');
    expect(statuses.map((r) => r.status)).toEqual(['active', 'error', 'suspended']);
    const { rows: orphan } = await client.query('SELECT 1 FROM article WHERE feed_id IS NULL AND starred_at IS NOT NULL');
    expect(orphan).toHaveLength(1);
    const { rows: noTitle } = await client.query('SELECT 1 FROM article WHERE title IS NULL');
    expect(noTitle).toHaveLength(1);
  });

  it('gli indirizzi dei feed sono solo cifrati e si rileggono con la chiave', async () => {
    const { rows } = await client.query<{ feed_url_enc: Buffer }>(
      "SELECT feed_url_enc FROM feed WHERE title = 'Feed con token nell’indirizzo'",
    );
    expect(rows[0].feed_url_enc.toString('latin1')).not.toContain('token=');
    expect(box.decrypt(rows[0].feed_url_enc)).toContain('token=SOLO-PROVA');
    const { rows: dump } = await client.query<{ t: string }>('SELECT string_agg(f::text, \'\') AS t FROM feed f');
    expect(dump[0].t).not.toContain('SOLO-PROVA');
  });

  it('un feed già presente (anche scritto diverso) è un doppione', async () => {
    await expect(
      client.query(`INSERT INTO feed (title, feed_url_enc, feed_url_hash) VALUES ('doppio', $1, $2)`, [
        box.encrypt('https://PAGINAZIONE.example/feed.xml#x'),
        box.fingerprint('https://PAGINAZIONE.example/feed.xml#x'),
      ]),
    ).rejects.toThrow('feed_feed_url_hash_key');
  });

  it('TEST_URL indica un database _test', () => {
    expect(TEST_URL).toMatch(/_test(\?|$)/);
  });
});
