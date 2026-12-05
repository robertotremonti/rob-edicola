import { appInfo } from '@/lib/app-info.ts';
import { getPool } from '@/lib/db.ts';

export const dynamic = 'force-dynamic';

/**
 * Controllo di salute per App Platform (health check della spec). Dice se il processo è vivo: risponde sempre 200,
 * anche con il database irraggiungibile, così una manutenzione del database non fa riavviare l'app a ripetizione
 * (l'interfaccia regge da sola: il menu laterale mostra l'errore). Lo stato del database è nel corpo
 * (`database: ok | unreachable`, `status: ok | degraded`), per il monitoraggio. Niente dettagli dell'errore
 * (VADEMECUM §4): quelli restano nei log.
 */
export async function GET() {
  const info = appInfo();
  const database = (await databaseReachable()) ? 'ok' : 'unreachable';
  return Response.json(
    { status: database === 'ok' ? 'ok' : 'degraded', version: info.version, region: info.region, commit: info.commit, database },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}

async function databaseReachable(): Promise<boolean> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    await Promise.race([
      getPool().query('SELECT 1'),
      new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error('timeout')), 3_000);
      }),
    ]);
    return true;
  } catch (err) {
    console.error('[health] database non raggiungibile:', (err as Error).message);
    return false;
  } finally {
    clearTimeout(timer);
  }
}
