import { appInfo } from '@/lib/app-info.ts';
import { getPool } from '@/lib/db.ts';

export const dynamic = 'force-dynamic';

/**
 * Controllo di salute per App Platform (health check della spec): risponde 200 se il database risponde, 503 se no.
 * Non mostra dettagli dell'errore (VADEMECUM §4): quelli restano nei log.
 */
export async function GET() {
  const info = appInfo();
  const body = { status: 'ok', version: info.version, region: info.region, commit: info.commit, database: 'ok' };
  try {
    await Promise.race([
      getPool().query('SELECT 1'),
      new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 3_000)),
    ]);
  } catch (err) {
    console.error('[health] database non raggiungibile:', (err as Error).message);
    return Response.json({ ...body, status: 'error', database: 'unreachable' }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
  }
  return Response.json(body, { headers: { 'Cache-Control': 'no-store' } });
}
