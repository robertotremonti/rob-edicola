/**
 * Cosa si sta leggendo (tutte, una cartella, un feed, con stella) e quale pagina: sta nell'indirizzo (ui.md §6),
 * così si ricarica e si condivide. Valori non validi tornano a «tutte» e alla prima pagina.
 */
export type Selection =
  | { kind: 'all' }
  | { kind: 'starred' }
  | { kind: 'folder'; id: number }
  | { kind: 'feed'; id: number };

export const PAGE_SIZE = 25;

type Params = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function positiveInt(value: string | undefined): number | null {
  if (!value || !/^\d{1,12}$/.test(value)) return null;
  const n = Number(value);
  return n > 0 ? n : null;
}

export function parseSelection(params: Params): Selection {
  if (first(params.vista) === 'stella') return { kind: 'starred' };
  const feed = positiveInt(first(params.feed));
  if (feed) return { kind: 'feed', id: feed };
  const folder = positiveInt(first(params.cartella));
  if (folder) return { kind: 'folder', id: folder };
  return { kind: 'all' };
}

export function parsePage(params: Params): number {
  return positiveInt(first(params.pagina)) ?? 1;
}

/** Indirizzo di una selezione, con la pagina solo se non è la prima. */
export function selectionHref(selection: Selection, page = 1): string {
  const query = new URLSearchParams();
  if (selection.kind === 'starred') query.set('vista', 'stella');
  if (selection.kind === 'folder') query.set('cartella', String(selection.id));
  if (selection.kind === 'feed') query.set('feed', String(selection.id));
  if (page > 1) query.set('pagina', String(page));
  const qs = query.toString();
  return qs ? `/?${qs}` : '/';
}

/** Pagina da mostrare: oltre l'ultima si mostra l'ultima (ui.md §6). */
export function clampPage(page: number, total: number, pageSize = PAGE_SIZE): number {
  const last = Math.max(1, Math.ceil(total / pageSize));
  return Math.min(Math.max(1, page), last);
}
