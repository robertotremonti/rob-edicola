import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { EmptyState } from '@/components/EmptyState.tsx';
import { Icon } from '@/components/icons/Icon.tsx';
import { Pagination } from '@/components/Pagination.tsx';
import { formatFull, formatWhen, plural } from '@/lib/format.ts';
import { loadArticles, selectionTitle } from '@/lib/reader.ts';
import { parsePage, parseSelection, selectionHref } from '@/lib/selection.ts';

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const title = await selectionTitle(parseSelection(await searchParams)).catch(() => null);
  return { title: title ?? 'Notizie' };
}

export default async function Home({ searchParams }: Props) {
  const params = await searchParams;
  const selection = parseSelection(params);
  const title = await selectionTitle(selection);
  if (title === null) notFound();
  const data = await loadArticles(selection, parsePage(params));
  const now = new Date();
  const starred = selection.kind === 'starred';

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title display">{title}</h1>
          <p className="page-subtitle">
            {starred ? plural(data.total, 'notizia con la stella', 'notizie con la stella') : plural(data.total, 'notizia non letta', 'notizie non lette')}
          </p>
        </div>
      </div>

      {data.total === 0 ? (
        <div className="card">
          {starred ? (
            <EmptyState
              kind="nothing"
              title="Nessuna notizia con la stella"
              text="Le notizie con la stella restano per sempre, anche quando il loro feed viene cancellato."
            />
          ) : (
            <EmptyState kind="done" title="Tutto letto" text="Non ci sono notizie da leggere qui. Le nuove arrivano da sole." />
          )}
        </div>
      ) : (
        <>
          <ol className="card article-list" aria-label="Notizie">
            {data.rows.map((a) => (
              <li key={a.id} className={a.read ? 'article-row is-read' : 'article-row'}>
                <h2 className={a.title ? 'article-title' : 'article-title is-missing'}>{a.title || 'Senza titolo'}</h2>
                {a.starred ? (
                  <span className="article-star">
                    <Icon name="starSolid" />
                    <span className="visually-hidden">Con stella</span>
                  </span>
                ) : (
                  <span />
                )}
                <div className="article-meta">
                  <span>{a.sourceName}</span>
                  {a.publishedAt && (
                    <>
                      <span aria-hidden="true">·</span>
                      <time dateTime={a.publishedAt.toISOString()} aria-label={formatFull(a.publishedAt)}>
                        {formatWhen(a.publishedAt, now)}
                      </time>
                    </>
                  )}
                </div>
                {a.snippet && <p className="article-snippet">{a.snippet}</p>}
              </li>
            ))}
          </ol>
          <Pagination
            page={data.page}
            total={data.total}
            pageSize={data.pageSize}
            href={(p) => selectionHref(selection, p)}
            noun="Notizie"
          />
        </>
      )}
    </>
  );
}
