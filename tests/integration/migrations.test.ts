import { cpSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { appliedMigrations, migrate } from '@/lib/migrator.ts';
import { MIGRATIONS, freshClient, hasDb, resetSchema } from './helpers.ts';

describe.skipIf(!hasDb)('migrazioni', () => {
  let client: pg.Client;
  beforeAll(async () => {
    client = await freshClient();
    await resetSchema(client);
  });
  afterAll(async () => {
    await client?.end();
  });

  it('applica tutte le migrazioni su un database vuoto, poi non fa nulla', async () => {
    const first = await migrate(client, MIGRATIONS);
    expect(first[0]).toBe('0001');
    expect(await migrate(client, MIGRATIONS)).toEqual([]);
    const { rows } = await client.query<{ table_name: string }>(
      "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY table_name",
    );
    expect(rows.map((r) => r.table_name)).toEqual(['article', 'feed', 'folder', 'schema_migrations']);
  });

  it('si ferma se una migrazione già applicata è stata modificata', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'mig-'));
    cpSync(MIGRATIONS, dir, { recursive: true });
    writeFileSync(join(dir, '0001_folders_feeds_articles.sql'), '-- cambiata\nSELECT 1;');
    await expect(migrate(client, dir)).rejects.toThrow('è cambiata');
  });

  it('una migrazione che fallisce non lascia niente a metà', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'mig-'));
    cpSync(MIGRATIONS, dir, { recursive: true });
    writeFileSync(join(dir, '9998_ok_part.sql'), 'CREATE TABLE half_done (id int); SELECT * FROM missing_table;');
    await expect(migrate(client, dir)).rejects.toThrow('9998_ok_part fallita');
    const { rows } = await client.query("SELECT to_regclass('public.half_done') AS t");
    expect(rows[0].t).toBeNull();
    expect((await appliedMigrations(client)).map((m) => m.version)).not.toContain('9998');
  });

  it('i vincoli del modello rifiutano i dati sbagliati', async () => {
    await expect(client.query("INSERT INTO folder (name) VALUES ('  ')")).rejects.toThrow();
    await client.query("INSERT INTO folder (name) VALUES ('Notizie')");
    await expect(client.query("INSERT INTO folder (name) VALUES (' notizie ')")).rejects.toThrow('folder_name_key');
    await expect(
      client.query("INSERT INTO feed (title, feed_url_enc, feed_url_hash, status) VALUES ('x', '\\x00', '\\x01', 'boh')"),
    ).rejects.toThrow();
  });
});
