import type pg from 'pg';
import { SecretBox } from './crypto.ts';

/**
 * Caricamento di dati inventati per l'ambiente di test (§3.6) e la demo (§3.7). Si usa solo dagli script e dai test:
 * cancella i dati, quindi lavora solo su un database il cui nome lo dichiara (guardDatabase).
 */
export type SeedArticle = {
  guid: string;
  title: string | null;
  summaryHtml?: string | null;
  url?: string | null;
  author?: string | null;
  /** minuti fa (negativo = nel futuro); null = senza data */
  minutesAgo: number | null;
  read?: boolean;
  starred?: boolean;
};
export type SeedFeed = {
  title: string;
  url: string;
  siteUrl?: string;
  notify?: boolean;
  status?: 'active' | 'error' | 'suspended';
  consecutiveErrors?: number;
  lastError?: string;
  articles: SeedArticle[];
};
export type SeedFolder = { name: string; feeds: SeedFeed[] };
export type SeedData = {
  folders: SeedFolder[];
  looseFeeds: SeedFeed[];
  /** notizie con la stella di feed già cancellati (feed_id vuoto) */
  orphanStarred: (SeedArticle & { sourceName: string })[];
};

/** Rifiuta di lavorare su un database il cui nome non finisce con uno dei suffissi ammessi. */
export async function guardDatabase(client: pg.ClientBase, suffixes: string[]): Promise<string> {
  const { rows } = await client.query<{ name: string }>('SELECT current_database() AS name');
  const name = rows[0].name;
  if (!suffixes.some((s) => name.endsWith(s))) {
    throw new Error(
      `Il database «${name}» non è un database ${suffixes.join(' o ')}: questo script cancella i dati e si ferma. ` +
        `Usa un database dedicato (vedi docs/test-environment.md e docs/demo.md).`,
    );
  }
  return name;
}

export async function resetData(client: pg.ClientBase): Promise<void> {
  await client.query('TRUNCATE article, feed, folder RESTART IDENTITY CASCADE');
}

export async function loadSeed(client: pg.ClientBase, data: SeedData, box: SecretBox, now = new Date()): Promise<void> {
  const at = (minutes: number | null) => (minutes === null ? null : new Date(now.getTime() - minutes * 60_000));

  async function insertArticles(feedId: number | null, sourceName: string, articles: SeedArticle[]) {
    for (const a of articles) {
      const published = at(a.minutesAgo);
      await client.query(
        `INSERT INTO article (feed_id, source_name, guid, url, title, author, summary_html, published_at, arrived_at,
                              extraction_status, read_at, starred_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'pending', $10, $11)`,
        [
          feedId,
          sourceName,
          a.guid,
          a.url ?? null,
          a.title,
          a.author ?? null,
          a.summaryHtml ?? null,
          published,
          published && published < now ? published : now,
          a.read ? now : null,
          a.starred ? (published ?? now) : null,
        ],
      );
    }
  }

  async function insertFeed(folderId: number | null, feed: SeedFeed, position: number) {
    const { rows } = await client.query<{ id: string }>(
      `INSERT INTO feed (folder_id, title, feed_url_enc, feed_url_hash, site_url, notify, status, consecutive_errors,
                         last_error, position, last_checked_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) RETURNING id`,
      [
        folderId,
        feed.title,
        box.encrypt(feed.url),
        box.fingerprint(feed.url),
        feed.siteUrl ?? null,
        feed.notify ?? false,
        feed.status ?? 'active',
        feed.consecutiveErrors ?? 0,
        feed.lastError ?? null,
        position,
        now,
      ],
    );
    await insertArticles(Number(rows[0].id), feed.title, feed.articles);
  }

  for (const [i, folder] of data.folders.entries()) {
    const { rows } = await client.query<{ id: string }>('INSERT INTO folder (name, position) VALUES ($1, $2) RETURNING id', [
      folder.name,
      i,
    ]);
    for (const [j, feed] of folder.feeds.entries()) await insertFeed(Number(rows[0].id), feed, j);
  }
  for (const [j, feed] of data.looseFeeds.entries()) await insertFeed(null, feed, j);
  for (const a of data.orphanStarred) await insertArticles(null, a.sourceName, [{ ...a, starred: true }]);
}

/** Cancella e ricarica tutto in una transazione: rilanciato, non duplica nulla. */
export async function reseed(client: pg.ClientBase, data: SeedData, box: SecretBox, now = new Date()): Promise<void> {
  await client.query('BEGIN');
  try {
    await resetData(client);
    await loadSeed(client, data, box, now);
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  }
}
