'use client';

import Link from 'next/link';

/** Errore inatteso (ui.md §1): niente messaggi tecnici, solo il codice di riferimento che nei log porta all'errore. */
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="card empty-state" role="alert">
      <p className="error-code">Errore 500{error.digest ? ` · riferimento ${error.digest}` : ''}</p>
      <h1 className="empty-title display">Qualcosa non ha funzionato</h1>
      <p className="empty-text">Riprova tra qualche istante. Se il problema resta, comunica il riferimento qui sopra.</p>
      <div className="empty-actions">
        <button type="button" className="button button-primary" onClick={reset}>
          Riprova
        </button>{' '}
        <Link className="button" href="/">
          Torna alle notizie
        </Link>
      </div>
    </div>
  );
}
