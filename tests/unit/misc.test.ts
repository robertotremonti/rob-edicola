import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { pageItems } from '@/components/Pagination.tsx';
import { avatarColor, initials } from '@/lib/avatar.ts';
import { appInfo, supportLine } from '@/lib/app-info.ts';
import { loadMigrations } from '@/lib/migrator.ts';
import { parseMotion, parseTheme } from '@/lib/preferences.ts';

describe('pageItems', () => {
  it('prima, ultima, corrente con le vicine; puntini solo per i salti', () => {
    expect(pageItems(1, 1)).toEqual([1]);
    expect(pageItems(1, 4)).toEqual([1, 2, 3, 4]);
    expect(pageItems(2, 13)).toEqual([1, 2, 3, 'gap', 13]);
    expect(pageItems(7, 13)).toEqual([1, 'gap', 6, 7, 8, 'gap', 13]);
    expect(pageItems(13, 13)).toEqual([1, 'gap', 12, 13]);
    // mai i puntini al posto di una sola pagina
    expect(pageItems(4, 6)).toEqual([1, 2, 3, 4, 5, 6]);
  });
});

describe('avatar', () => {
  it('iniziali di nome e cognome', () => {
    expect(initials('Marta Rossi')).toBe('MR');
    expect(initials('lettore')).toBe('L');
    expect(initials('  ')).toBe('?');
  });
  it('stesso nome, stesso colore', () => {
    expect(avatarColor('Marta Rossi')).toBe(avatarColor(' Marta Rossi '));
  });
});

describe('preferenze', () => {
  it('valori non validi tornano ai predefiniti', () => {
    expect(parseTheme('dark')).toBe('dark');
    expect(parseTheme('blu')).toBe('auto');
    expect(parseTheme(undefined)).toBe('auto');
    expect(parseMotion('reduce')).toBe('reduce');
    expect(parseMotion('x')).toBe('system');
  });
});

describe('appInfo', () => {
  it('versione da package.json, regione e build dalle variabili', () => {
    process.env.APP_REGION = 'EU · Francoforte';
    process.env.COMMIT_HASH = 'abcdef1234567';
    const info = appInfo();
    expect(info.version).toMatch(/^\d+\.\d+\.\d+$/);
    expect(info.region).toBe('EU · Francoforte');
    expect(info.commit).toBe('abcdef1');
    expect(supportLine(info)).toContain(`v${info.version} · EU · Francoforte · build abcdef1`);
    delete process.env.APP_REGION;
    delete process.env.COMMIT_HASH;
    expect(appInfo().region).toBe('Locale');
    expect(supportLine(appInfo())).toContain('build locale');
  });
});

describe('loadMigrations', () => {
  it('ordina i file e rifiuta nomi o versioni sbagliati', () => {
    const dir = mkdtempSync(join(tmpdir(), 'mig-'));
    writeFileSync(join(dir, '0002_b.sql'), 'SELECT 2');
    writeFileSync(join(dir, '0001_a.sql'), 'SELECT 1');
    expect(loadMigrations(dir).map((m) => m.version)).toEqual(['0001', '0002']);
    writeFileSync(join(dir, '0003-Bad.sql'), '');
    expect(() => loadMigrations(dir)).toThrow('non valido');
  });
  it('il checksum non dipende dai fine riga (CRLF)', () => {
    const lf = mkdtempSync(join(tmpdir(), 'mig-'));
    const crlf = mkdtempSync(join(tmpdir(), 'mig-'));
    writeFileSync(join(lf, '0001_a.sql'), 'SELECT 1;\nSELECT 2;\n');
    writeFileSync(join(crlf, '0001_a.sql'), 'SELECT 1;\r\nSELECT 2;\r\n');
    expect(loadMigrations(crlf)[0].checksum).toBe(loadMigrations(lf)[0].checksum);
  });
  it('le migrazioni del repo hanno nomi validi', () => {
    expect(loadMigrations(fileURLToPath(new URL('../../migrations/', import.meta.url))).length).toBeGreaterThan(0);
  });
});
