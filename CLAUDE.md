# rob-edicola

Parla sempre in italiano con l'utente.

Lettore di feed RSS personale (un solo utente): un server su DigitalOcean App Platform scarica i feed ogni pochi minuti,
salva le notizie con l'articolo completo estratto, e una webapp installabile (PWA) su iPhone e Mac le mostra, con lo
stato letto/non letto, la stella, il badge dei non letti e le notifiche push.

## Regole
- Segui l'Omnidea Development Vademecum, repo `omnidea/omnidea-development-vademecum` (`VADEMECUM.md`, `ui.md` per
  l'interfaccia). In una sessione cloud leggilo dal clone di quel repo; se non c'è, chiedilo e non procedere a memoria.
- Analisi, scheletro dei dati, flussi e ordine di sviluppo: [`docs/analysis.md`](docs/analysis.md). Si aggiorna a ogni
  cambio della struttura.
- Backlog e passi per l'utente: [`docs/backlog.md`](docs/backlog.md).

## Comandi
Ancora nessuno: si scrivono qui quando nasce lo scheletro dell'app (installazione, avvio, build, lint, test, un test solo).

## Trappole
- Gli indirizzi di alcuni feed contengono **token personali**: sono segreti (VADEMECUM §4). Mai nel repo, nei log,
  nei test o nelle schermate; nel database si salvano cifrati. Il file OPML originale non va nel repo.
- Ogni richiesta verso siti esterni (feed, articoli, immagini) segue VADEMECUM §4 «Link esterni letti dall'app».
- Il controllo dei feed è un lavoro in background: con un deploy il processo si riavvia, quindi presa atomica e
  battito nel database (VADEMECUM §2).

## Decisioni (2026-12-05, con l'utente)
- Server e webapp nostri, non FreshRSS/Miniflux.
- Next.js + PostgreSQL gestito su DigitalOcean App Platform; dominio di sviluppo `edicola.dev.omnidea.it`.
- Interfaccia secondo `ui.md`, temi chiaro e scuro; layout del prototipo approvato (link in `docs/analysis.md`, requisito 11).
- Colore arancio dei feed RSS (riga `#F76707`, marchio `#C2410C` chiaro / `#FF8A3D` scuro) e icona `newspaper`: file in
  `public/icons/`, generati dallo script del vademecum, mai ridisegnati a mano.
- Salvataggio dell'articolo completo, immagini non archiviate.
- Conservazione: lette 30 giorni, non lette 90, con la stella per sempre (anche se si cancella il feed).
- Lettura offline delle non lette, senza immagini.
- Accesso con passkey (Face ID / Touch ID).
- Notifiche push per i feed scelti più riepilogo a orari fissi; aggiornano il badge.
