import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="card empty-state">
      <p className="error-code">Errore 404</p>
      <h1 className="empty-title display">Pagina non trovata</h1>
      <p className="empty-text">La pagina non esiste più o l’indirizzo è sbagliato. Una cartella o un feed cancellati non si aprono più.</p>
      <div className="empty-actions">
        <Link className="button button-primary" href="/">
          Torna alle notizie
        </Link>
      </div>
    </div>
  );
}
