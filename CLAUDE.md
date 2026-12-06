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
Node 22 (≥ 22.18) e PostgreSQL ≥ 16; `.env` da `.env.example` (database e chiave). Dettagli in `docs/guides/developer.it.md`.
- Installare: `npm install` · avviare: `npm run dev` · build: `npm run build` · produzione: `npm start`
- Lint: `npm run lint` · tipi: `npm run typecheck`
- Test unitari e di integrazione: `npm test` (integrazione solo con `TEST_DATABASE_URL`, database `…_test`, svuotato)
- Un test solo: `npx vitest run tests/unit/selection.test.ts` oppure `npx vitest run -t "nome del test"`
- End-to-end: `npm run test:e2e` (database `E2E_DATABASE_URL`, di base `rob_edicola_testenv`, ricaricato);
  un file: `npx playwright test tests/e2e/shell.spec.ts`
- Migrazioni: `npm run db:migrate` · stato: `npm run db:status` · nuova: file `migrations/NNNN_descrizione.sql`
- Ambiente di test: `DATABASE_URL=…/rob_edicola_testenv npm run db:test-env` (docs/test-environment.md)
- Demo: `DATABASE_URL=…/rob_edicola_demo npm run db:demo`, poi l'app con `DEMO_MODE=1` (docs/demo.md)
- Icone: `npm run icons:copy` (copia dal vademecum solo quelle elencate in `scripts/copy-icons.mjs`)

## Trappole
- Gli indirizzi di alcuni feed contengono **token personali**: sono segreti (VADEMECUM §4). Mai nel repo, nei log,
  nei test o nelle schermate; nel database si salvano cifrati. Il file OPML originale non va nel repo.
- Ogni richiesta verso siti esterni (feed, articoli, immagini) segue VADEMECUM §4 «Link esterni letti dall'app».
- Il controllo dei feed è un lavoro in background: con un deploy il processo si riavvia, quindi presa atomica e
  battito nel database (VADEMECUM §2).
- Le migrazioni già applicate non si modificano (il checksum lo blocca): per cambiare si aggiunge un file. In
  produzione le applica il job PRE_DEPLOY della spec. Ogni cambio di struttura aggiorna `docs/analysis.md` §6.
- Gli script in `scripts/` sono TypeScript eseguito da Node senza compilazione: import interni con estensione `.ts`,
  niente alias `@/`, solo sintassi cancellabile (niente `enum`, niente proprietà nei parametri del costruttore).
- Gli script di demo e ambiente di test cancellano i dati: lavorano solo su database `…_demo` / `…_testenv`.
- `.do/app.yaml` serve per creare l'app: per modificarla si parte dalla spec live (contiene i segreti cifrati).
- Interfaccia: solo token di `src/app/styles/tokens.css` (`light-dark()`), mai colori, durate o attributi `title` a mano;
  icone solo dal file generato, font solo quelli in `src/app/fonts/`.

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

## Decisioni prese nello sviluppo (da confermare con l'utente)
- 2026-12-05, scheletro: interfaccia in italiano (prodotto per un solo utente in Italia, VADEMECUM §6); nel codice e
  nel database nomi in inglese.
