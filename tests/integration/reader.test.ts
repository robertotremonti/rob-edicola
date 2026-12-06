import { randomBytes } from 'node:crypto';
import type pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { testEnvData } from '@/data/test-env.ts';
import { SecretBox } from '@/lib/crypto.ts';
import { migrate } from '@/lib/migrator.ts';
import { reseed } from '@/lib/seed.ts';
import { MIGRATIONS, TEST_URL, freshClient, hasDb, resetSchema } from './helpers.ts';

describe.skipIf(!hasDb)('query dell’elenco e del menu laterale', () => {
  let client: pg.Client;
  let reader: typeof import('@/lib/reader.ts');

  beforeAll(async () => {
    client = await freshClient();
    await resetSchema(client);
    await migrate(client, MIGRATIONS);
    await reseed(client, testEnvData, new SecretBox(randomBytes(32)));
    process.env.DATABASE_URL = TEST_URL;
    reader = await import('@/lib/reader.ts');
  });
  afterAll(async () => {
    const { getPool } = await import('@/lib/db.ts');
    await getPool().end();
    await client?.end();
  });

  const feedId = async (title: string) =>
    Number((await client.query<{ id: string }>('SELECT id FROM feed WHERE title = $1', [title])).rows[0].id);
  const folderId = async (name: string) =>
    Number((await client.query<{ id: string }>('SELECT id FROM folder WHERE name = $1', [name])).rows[0].id);

  it('il menu laterale conta i non letti per feed, cartella e in tutto', async () => {
    const s = await reader.loadSidebar();
    const limits = s.folders.find((f) => f.name === 'Casi limite')!;
    expect(limits.feeds.find((f) => f.title.startsWith('Feed con 60'))!.unread).toBe(60);
    expect(limits.unread).toBe(limits.feeds.reduce((n, f) => n + f.unread, 0));
    expect(s.folders.find((f) => f.name === 'Cartella vuota')).toMatchObject({ unread: 0, feeds: [] });
    expect(s.folders.find((f) => f.name === 'Tutto letto')!.unread).toBe(0);
    expect(s.looseFeeds.map((f) => f.title)).toEqual(['Feed fuori cartella']);
    const all = s.folders.reduce((n, f) => n + f.unread, 0) + s.looseFeeds.reduce((n, f) => n + f.unread, 0);
    expect(s.totalUnread).toBe(all);
    expect(s.starred).toBe(2);
    expect(limits.feeds.find((f) => f.title === 'Feed in errore')!.status).toBe('error');
  });

  it('pagina le notizie sul server, 25 per pagina, e oltre l’ultima mostra l’ultima', async () => {
    const id = await feedId('Feed con 60 notizie (paginazione)');
    const p1 = await reader.loadArticles({ kind: 'feed', id }, 1);
    expect(p1).toMatchObject({ total: 60, page: 1, pageSize: 25 });
    expect(p1.rows).toHaveLength(25);
    expect(p1.rows[0].title).toBe('Notizia di prova n. 1');
    const p3 = await reader.loadArticles({ kind: 'feed', id }, 99);
    expect(p3.page).toBe(3);
    expect(p3.rows).toHaveLength(10);
    const ids = new Set([...p1.rows, ...(await reader.loadArticles({ kind: 'feed', id }, 2)).rows, ...p3.rows].map((r) => r.id));
    expect(ids.size).toBe(60);
  });

  it('per tutte e per cartella mostra solo le non lette; con stella anche le lette e quelle senza feed', async () => {
    const read = await reader.loadArticles({ kind: 'folder', id: await folderId('Tutto letto') }, 1);
    expect(read.total).toBe(0);
    const starred = await reader.loadArticles({ kind: 'starred' }, 1);
    expect(starred.rows.map((r) => r.sourceName).sort()).toEqual(['Feed cancellato', 'Feed tutto letto']);
    expect(starred.rows.every((r) => r.starred)).toBe(true);
    const all = await reader.loadArticles({ kind: 'all' }, 1);
    expect(all.rows.every((r) => !r.read)).toBe(true);
  });

  it('l’anteprima è testo semplice e una notizia senza data usa l’arrivo', async () => {
    const id = await feedId('Feed con HTML insidioso');
    const page = await reader.loadArticles({ kind: 'feed', id }, 1);
    const tricky = page.rows.find((r) => r.title?.startsWith('<b>'))!;
    expect(tricky.snippet).toBe('Testo con tag, <entità> e 📰 emoji.');
    const undated = page.rows.find((r) => r.title === 'Notizia senza data')!;
    expect(undated.publishedAt).toBeInstanceOf(Date);
  });

  it('cartelle e feed che non esistono non hanno titolo (la pagina risponde 404)', async () => {
    expect(await reader.selectionTitle({ kind: 'feed', id: 999999 })).toBeNull();
    expect(await reader.selectionTitle({ kind: 'folder', id: 999999 })).toBeNull();
    expect(await reader.selectionTitle({ kind: 'starred' })).toBe('Con stella');
  });
});
