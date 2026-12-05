import type { ReactNode } from 'react';
import { Icon } from './icons/Icon.tsx';

/** Stato vuoto (ui.md §6): ancora niente, nessun risultato, tutto fatto. */
export function EmptyState({
  kind,
  title,
  text,
  action,
}: {
  kind: 'nothing' | 'noResults' | 'done';
  title: string;
  text: string;
  action?: ReactNode;
}) {
  const icon = kind === 'done' ? 'emptyDone' : kind === 'noResults' ? 'emptyNoResults' : 'emptyNothing';
  return (
    <div className="empty-state">
      <div className="empty-icon">
        <Icon name={icon} />
      </div>
      <h2 className="empty-title display">{title}</h2>
      <p className="empty-text">{text}</p>
      {action && <div className="empty-actions">{action}</div>}
    </div>
  );
}
