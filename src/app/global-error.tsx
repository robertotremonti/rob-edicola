'use client';

/** Errore nell'ossatura stessa della pagina: pagina minima, con i suoi stili, senza dipendere dal resto dell'app. */
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="it">
      <body style={{ fontFamily: 'system-ui, sans-serif', padding: 32, background: '#f4f4f6', color: '#1c1c1e' }}>
        <p style={{ color: '#5a5a63' }}>Errore 500{error.digest ? ` · riferimento ${error.digest}` : ''}</p>
        <h1>Qualcosa non ha funzionato</h1>
        <p>Riprova tra qualche istante. Se il problema resta, comunica il riferimento qui sopra.</p>
        <button type="button" onClick={reset} style={{ height: 38, padding: '0 16px', fontWeight: 600 }}>
          Riprova
        </button>
      </body>
    </html>
  );
}
