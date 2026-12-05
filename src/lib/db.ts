import pg from 'pg';
import { poolConfig } from './db-config.ts';

// Un solo pool per processo; in sviluppo il ricaricamento dei moduli lo ricreerebbe a ogni modifica.
const globalForPool = globalThis as unknown as { edicolaPool?: pg.Pool };

export function getPool(): pg.Pool {
  if (!globalForPool.edicolaPool) {
    globalForPool.edicolaPool = new pg.Pool(poolConfig(process.env.DATABASE_URL, process.env.DATABASE_CA_CERT));
    // Un errore su una connessione inattiva non deve far cadere il processo: il pool la scarta.
    globalForPool.edicolaPool.on('error', (err) => console.error('[db] errore su una connessione inattiva:', err.message));
  }
  return globalForPool.edicolaPool;
}

export async function query<T extends pg.QueryResultRow>(text: string, values?: unknown[]): Promise<T[]> {
  const result = await getPool().query<T>(text, values);
  return result.rows;
}
