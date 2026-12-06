import type { PoolConfig } from 'pg';

/**
 * Configurazione della connessione a PostgreSQL a partire da DATABASE_URL e, sul database gestito di DigitalOcean,
 * dal certificato della CA (`${db.CA_CERT}` nella spec, VADEMECUM §2).
 *
 * `sslmode` si toglie dall'indirizzo e si traduce in un'opzione esplicita: con pg 8 i parametri dell'indirizzo
 * prevalgono sull'opzione `ssl`, e la CA passata a parte verrebbe ignorata.
 */
export function poolConfig(url: string | undefined, caCert?: string | undefined): PoolConfig {
  if (!url) throw new Error('DATABASE_URL non è impostata (vedi .env.example).');
  const parsed = new URL(url);
  const sslmode = parsed.searchParams.get('sslmode');
  parsed.searchParams.delete('sslmode');

  let ssl: PoolConfig['ssl'] = false;
  if (caCert) ssl = { ca: caCert, rejectUnauthorized: true };
  else if (sslmode && sslmode !== 'disable') ssl = { rejectUnauthorized: true };

  return { connectionString: parsed.toString(), ssl, max: 5, connectionTimeoutMillis: 5_000, idleTimeoutMillis: 30_000 };
}
