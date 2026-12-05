import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type pg from 'pg';

/**
 * Migrazioni versionate: file SQL in migrations/ con nome `NNNN_descrizione.sql`, applicati una volta sola, in ordine,
 * ognuno nella sua transazione. Solo in avanti: una migrazione già applicata non si modifica (il checksum lo
 * controlla), per cambiare si aggiunge un file nuovo. Un lock consultivo impedisce che due processi (per esempio il
 * job di pre-deploy e un avvio manuale) le applichino insieme.
 */
export type Migration = { version: string; name: string; sql: string; checksum: string };
export type AppliedMigration = { version: string; name: string; checksum: string; applied_at: Date };

const FILE = /^(\d{4})_([a-z0-9_]+)\.sql$/;
const LOCK_ID = 720_261_205; // costante qualsiasi, uguale per tutti i processi dell'app

export function loadMigrations(dir: string): Migration[] {
  const files = readdirSync(dir).filter((f) => f.endsWith('.sql')).sort();
  const seen = new Set<string>();
  return files.map((file) => {
    const match = FILE.exec(file);
    if (!match) throw new Error(`Nome di migrazione non valido: ${file} (atteso NNNN_descrizione.sql).`);
    const [, version, name] = match;
    if (seen.has(version)) throw new Error(`Versione di migrazione ripetuta: ${version}.`);
    seen.add(version);
    const sql = readFileSync(join(dir, file), 'utf8');
    // il checksum non dipende dai fine riga (checkout con CRLF su Windows)
    return { version, name, sql, checksum: createHash('sha256').update(sql.replace(/\r\n/g, '\n')).digest('hex') };
  });
}

async function ensureTable(client: pg.ClientBase): Promise<void> {
  await client.query(`CREATE TABLE IF NOT EXISTS schema_migrations (
    version text PRIMARY KEY,
    name text NOT NULL,
    checksum text NOT NULL,
    applied_at timestamptz NOT NULL DEFAULT now()
  )`);
}

export async function appliedMigrations(client: pg.ClientBase): Promise<AppliedMigration[]> {
  await ensureTable(client);
  const { rows } = await client.query<AppliedMigration>(
    'SELECT version, name, checksum, applied_at FROM schema_migrations ORDER BY version',
  );
  return rows;
}

/** Applica le migrazioni mancanti e restituisce le versioni applicate. */
export async function migrate(client: pg.ClientBase, dir: string, log: (msg: string) => void = () => {}): Promise<string[]> {
  const migrations = loadMigrations(dir);
  await client.query('SELECT pg_advisory_lock($1)', [LOCK_ID]);
  try {
    const applied = new Map((await appliedMigrations(client)).map((m) => [m.version, m]));
    for (const [version, done] of applied) {
      const file = migrations.find((m) => m.version === version);
      if (!file) throw new Error(`La migrazione ${version} (${done.name}) è nel database ma non nei file.`);
      if (file.checksum !== done.checksum) {
        throw new Error(`La migrazione ${version} (${done.name}) è cambiata dopo essere stata applicata: aggiungine una nuova.`);
      }
    }
    const done: string[] = [];
    for (const m of migrations.filter((m) => !applied.has(m.version))) {
      log(`Applico ${m.version}_${m.name}…`);
      await client.query('BEGIN');
      try {
        await client.query(m.sql);
        await client.query('INSERT INTO schema_migrations (version, name, checksum) VALUES ($1, $2, $3)', [
          m.version,
          m.name,
          m.checksum,
        ]);
        await client.query('COMMIT');
      } catch (err) {
        await client.query('ROLLBACK');
        throw new Error(`Migrazione ${m.version}_${m.name} fallita: ${(err as Error).message}`, { cause: err });
      }
      done.push(m.version);
    }
    return done;
  } finally {
    await client.query('SELECT pg_advisory_unlock($1)', [LOCK_ID]);
  }
}
