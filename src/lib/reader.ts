import { query } from './db.ts';
import { PAGE_SIZE, clampPage, type Selection } from './selection.ts';
import { textSnippet } from './text.ts';

export type SidebarFeed = { id: number; title: string; unread: number; status: 'active' | 'error' | 'suspended' };
export type SidebarFolder = { id: number; name: string; unread: number; feeds: SidebarFeed[] };
export type Sidebar = { totalUnread: number; starred: number; folders: SidebarFolder[]; looseFeeds: SidebarFeed[] };

export async function loadSidebar(): Promise<Sidebar> {
  const feeds = await query<{
    id: string;
    folder_id: string | null;
    title: string;
    status: SidebarFeed['status'];
    unread: number;
  }>(
    `SELECT f.id, f.folder_id, f.title, f.status,
            (SELECT count(*)::int FROM article a WHERE a.feed_id = f.id AND a.read_at IS NULL) AS unread
       FROM feed f
      ORDER BY f.position, lower(f.title), f.id`,
  );
  const folders = await query<{ id: string; name: string }>('SELECT id, name FROM folder ORDER BY position, lower(name), id');
  const [counts] = await query<{ total_unread: number; starred: number }>(
    `SELECT count(*) FILTER (WHERE read_at IS NULL)::int AS total_unread,
            count(*) FILTER (WHERE starred_at IS NOT NULL)::int AS starred
       FROM article`,
  );

  const toFeed = (f: (typeof feeds)[number]): SidebarFeed => ({ id: Number(f.id), title: f.title, unread: f.unread, status: f.status });
  return {
    totalUnread: counts.total_unread,
    starred: counts.starred,
    folders: folders.map((folder) => {
      const own = feeds.filter((f) => f.folder_id === folder.id).map(toFeed);
      return { id: Number(folder.id), name: folder.name, unread: own.reduce((n, f) => n + f.unread, 0), feeds: own };
    }),
    looseFeeds: feeds.filter((f) => f.folder_id === null).map(toFeed),
  };
}

export type ArticleRow = {
  id: number;
  title: string | null;
  sourceName: string;
  publishedAt: Date | null;
  snippet: string;
  starred: boolean;
  read: boolean;
};
export type ArticlePage = { rows: ArticleRow[]; total: number; page: number; pageSize: number };

/**
 * Notizie della selezione, dal più recente, paginate sul server (ui.md §6). Per tutte, cartelle e feed si mostrano
 * le non lette; per «con stella» tutte quelle con la stella, lette o no.
 */
export async function loadArticles(selection: Selection, requestedPage: number): Promise<ArticlePage> {
  const where: string[] = [];
  const values: unknown[] = [];
  if (selection.kind === 'starred') where.push('a.starred_at IS NOT NULL');
  else where.push('a.read_at IS NULL');
  if (selection.kind === 'feed') {
    values.push(selection.id);
    where.push(`a.feed_id = $${values.length}`);
  }
  if (selection.kind === 'folder') {
    values.push(selection.id);
    where.push(`a.feed_id IN (SELECT id FROM feed WHERE folder_id = $${values.length})`);
  }
  const filter = where.join(' AND ');

  const [{ total }] = await query<{ total: number }>(`SELECT count(*)::int AS total FROM article a WHERE ${filter}`, values);
  const page = clampPage(requestedPage, total);
  const order =
    selection.kind === 'starred'
      ? 'a.starred_at DESC, a.id DESC'
      : 'coalesce(a.published_at, a.arrived_at) DESC, a.id DESC';
  const rows = await query<{
    id: string;
    title: string | null;
    source_name: string;
    published_at: Date | null;
    arrived_at: Date;
    summary_html: string | null;
    starred_at: Date | null;
    read_at: Date | null;
  }>(
    `SELECT a.id, a.title, a.source_name, a.published_at, a.arrived_at, left(a.summary_html, 4000) AS summary_html,
            a.starred_at, a.read_at
       FROM article a
      WHERE ${filter}
      ORDER BY ${order}
      LIMIT ${PAGE_SIZE} OFFSET ${(page - 1) * PAGE_SIZE}`,
    values,
  );
  return {
    total,
    page,
    pageSize: PAGE_SIZE,
    rows: rows.map((r) => ({
      id: Number(r.id),
      title: r.title,
      sourceName: r.source_name,
      publishedAt: r.published_at ?? r.arrived_at,
      snippet: textSnippet(r.summary_html, 220),
      starred: r.starred_at !== null,
      read: r.read_at !== null,
    })),
  };
}

/** Nome della selezione per il titolo della pagina; null se la cartella o il feed non esistono. */
export async function selectionTitle(selection: Selection): Promise<string | null> {
  if (selection.kind === 'all') return 'Tutte le notizie';
  if (selection.kind === 'starred') return 'Con stella';
  const table = selection.kind === 'folder' ? 'folder' : 'feed';
  const column = selection.kind === 'folder' ? 'name' : 'title';
  const [row] = await query<{ label: string }>(`SELECT ${column} AS label FROM ${table} WHERE id = $1`, [selection.id]);
  return row?.label ?? null;
}
