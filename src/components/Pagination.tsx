import Link from 'next/link';
import { formatNumber } from '@/lib/format.ts';

/** Le pagine da mostrare: prima, ultima, la corrente con le vicine; i puntini solo per salti di più di una pagina. */
export function pageItems(page: number, last: number): (number | 'gap')[] {
  const wanted = new Set([1, last, page - 1, page, page + 1].filter((p) => p >= 1 && p <= last));
  const sorted = [...wanted].sort((a, b) => a - b);
  const out: (number | 'gap')[] = [];
  for (const [i, p] of sorted.entries()) {
    const prev = sorted[i - 1];
    if (prev !== undefined && p - prev === 2) out.push(prev + 1);
    else if (prev !== undefined && p - prev > 2) out.push('gap');
    out.push(p);
  }
  return out;
}

/** Paginazione (ui.md §6): posizione a sinistra, Precedente, numeri e Successiva a destra; ogni pagina è un link. */
export function Pagination({
  page,
  total,
  pageSize,
  href,
  noun,
}: {
  page: number;
  total: number;
  pageSize: number;
  href: (page: number) => string;
  noun: string;
}) {
  const last = Math.max(1, Math.ceil(total / pageSize));
  if (last === 1) return null;
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);
  return (
    <nav className="pagination" aria-label="Pagine">
      <span>
        {noun} {formatNumber(from)}–{formatNumber(to)} di {formatNumber(total)} · pagina {formatNumber(page)} di {formatNumber(last)}
      </span>
      <div className="pagination-pages">
        {page > 1 ? (
          <Link className="page-link" href={href(page - 1)} rel="prev">
            Precedente
          </Link>
        ) : (
          <span className="page-link" aria-disabled="true">
            Precedente
          </span>
        )}
        {pageItems(page, last).map((p, i) =>
          p === 'gap' ? (
            <span key={`gap-${i}`} className="page-gap" aria-hidden="true">
              …
            </span>
          ) : (
            <Link
              key={p}
              className="page-link page-number"
              href={href(p)}
              aria-current={p === page ? 'page' : undefined}
              aria-label={`Pagina ${p}`}
            >
              {formatNumber(p)}
            </Link>
          ),
        )}
        {page < last ? (
          <Link className="page-link" href={href(page + 1)} rel="next">
            Successiva
          </Link>
        ) : (
          <span className="page-link" aria-disabled="true">
            Successiva
          </span>
        )}
      </div>
    </nav>
  );
}
