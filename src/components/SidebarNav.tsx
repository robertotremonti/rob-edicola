'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { Fragment, useEffect } from 'react';
import { badgeCount, plural } from '@/lib/format.ts';
import type { Sidebar } from '@/lib/reader.ts';
import { parseSelection, selectionHref, type Selection } from '@/lib/selection.ts';
import { Icon } from './icons/Icon.tsx';

function same(a: Selection, b: Selection): boolean {
  if (a.kind !== b.kind) return false;
  return (a.kind !== 'folder' && a.kind !== 'feed') || a.id === (b as typeof a).id;
}

function Count({ n, attention }: { n: number; attention: boolean }) {
  if (attention && n === 0) return null;
  return (
    <span className={attention ? 'badge badge-attention' : 'badge'} aria-hidden="true">
      {badgeCount(n)}
    </span>
  );
}

/** Menu laterale (ui.md §1, §4): tutte, con stella, cartelle e feed con i non letti; la voce corrente segue l'indirizzo. */
export function SidebarNav({ data }: { data: Sidebar }) {
  const pathname = usePathname();
  const params = useSearchParams();
  const current: Selection | null = pathname === '/' ? parseSelection(Object.fromEntries(params.entries())) : null;

  // sul telefono il menu si chiude scegliendo una pagina, con Esc o con il clic fuori
  useEffect(() => {
    document.documentElement.dataset.navOpen = 'false';
  }, [pathname, params]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && document.documentElement.dataset.navOpen === 'true') {
        document.documentElement.dataset.navOpen = 'false';
        document.querySelector<HTMLElement>('.nav-toggle')?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const item = (
    selection: Selection,
    label: string,
    icon: 'newspaper' | 'star' | 'folder' | 'rss',
    count: number,
    attention: boolean,
    opts: { nested?: boolean; status?: 'active' | 'error' | 'suspended' } = {},
  ) => {
    const isCurrent = current !== null && same(current, selection);
    const unreadText = attention ? (count > 0 ? `, ${plural(count, 'non letta', 'non lette')}` : '') : `, ${count}`;
    const statusText = opts.status === 'error' ? ', in errore' : opts.status === 'suspended' ? ', sospeso' : '';
    return (
      <li>
        <Link
          href={selectionHref(selection)}
          className={opts.nested ? 'nav-item is-nested' : 'nav-item'}
          aria-current={isCurrent ? 'page' : undefined}
          aria-label={`${label}${unreadText}${statusText}`}
        >
          <Icon name={icon} />
          <span className="nav-item-label">{label}</span>
          {opts.status && opts.status !== 'active' && (
            <span className={opts.status === 'error' ? 'nav-status is-error' : 'nav-status'}>
              <Icon name={opts.status === 'error' ? 'error' : 'warning'} />
            </span>
          )}
          <Count n={count} attention={attention} />
        </Link>
      </li>
    );
  };

  return (
    <nav aria-label="Feed">
      <ul className="nav-list">
        {item({ kind: 'all' }, 'Tutte le notizie', 'newspaper', data.totalUnread, true)}
        {item({ kind: 'starred' }, 'Con stella', 'star', data.starred, false)}
      </ul>
      {data.folders.length > 0 && (
        <>
          <h2 className="nav-group-title">Cartelle</h2>
          <ul className="nav-list">
            {data.folders.map((folder) => (
              <li key={folder.id}>
                <ul className="nav-list">
                  {item({ kind: 'folder', id: folder.id }, folder.name, 'folder', folder.unread, true)}
                  {folder.feeds.map((feed) => (
                    <Fragment key={feed.id}>{item({ kind: 'feed', id: feed.id }, feed.title, 'rss', feed.unread, true, { nested: true, status: feed.status })}</Fragment>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </>
      )}
      {data.looseFeeds.length > 0 && (
        <>
          <h2 className="nav-group-title">Fuori cartella</h2>
          <ul className="nav-list">
            {data.looseFeeds.map((feed) => (
              <Fragment key={feed.id}>{item({ kind: 'feed', id: feed.id }, feed.title, 'rss', feed.unread, true, { status: feed.status })}</Fragment>
            ))}
          </ul>
        </>
      )}
    </nav>
  );
}
