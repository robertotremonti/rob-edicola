import { describe, expect, it } from 'vitest';
import { poolConfig } from '@/lib/db-config.ts';

describe('poolConfig', () => {
  it('senza DATABASE_URL si ferma con un messaggio chiaro', () => {
    expect(() => poolConfig(undefined)).toThrow('DATABASE_URL');
  });
  it('in locale niente TLS', () => {
    const c = poolConfig('postgres://localhost:5432/rob_edicola_dev');
    expect(c.ssl).toBe(false);
  });
  it('con la CA di DigitalOcean verifica il certificato e toglie sslmode dall’indirizzo', () => {
    const c = poolConfig('postgresql://u:p@db.example:25060/rob-edicola?sslmode=require', 'CA');
    expect(c.ssl).toEqual({ ca: 'CA', rejectUnauthorized: true });
    expect(c.connectionString).not.toContain('sslmode');
  });
  it('sslmode=require senza CA: TLS con verifica', () => {
    expect(poolConfig('postgres://h/db?sslmode=require').ssl).toEqual({ rejectUnauthorized: true });
    expect(poolConfig('postgres://h/db?sslmode=disable').ssl).toBe(false);
  });
});
