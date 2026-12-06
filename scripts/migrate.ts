// Applica le migrazioni di migrations/ al database di DATABASE_URL (o mostra lo stato con --status).
// In produzione lo lancia il job PRE_DEPLOY della spec (.do/app.yaml) prima di ogni deploy.
//
//   npm run db:migrate
//   npm run db:status
import { fileURLToPath } from 'node:url';
import pg from 'pg';
import { poolConfig } from '../src/lib/db-config.ts';
import { appliedMigrations, loadMigrations, migrate } from '../src/lib/migrator.ts';

const dir = fileURLToPath(new URL('../migrations/', import.meta.url));
const client = new pg.Client(poolConfig(process.env.DATABASE_URL, process.env.DATABASE_CA_CERT));

try {
  await client.connect();
  if (process.argv.includes('--status')) {
    const applied = new Map((await appliedMigrations(client)).map((m) => [m.version, m]));
    for (const m of loadMigrations(dir)) {
      const done = applied.get(m.version);
      console.log(`${done ? '✓' : '·'} ${m.version}_${m.name}${done ? `  (${done.applied_at.toISOString()})` : '  da applicare'}`);
    }
  } else {
    const done = await migrate(client, dir, console.log);
    console.log(done.length ? `Migrazioni applicate: ${done.join(', ')}.` : 'Database già aggiornato.');
  }
} catch (err) {
  console.error((err as Error).message);
  process.exitCode = 1;
} finally {
  await client.end();
}
