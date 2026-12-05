# rob-edicola: guida per lo sviluppatore

Versione inglese: [developer.en.md](developer.en.md). Le due versioni dicono la stessa cosa e si aggiornano insieme.

## Architettura

- **Next.js 16** (App Router, TypeScript) per la webapp e le API, **PostgreSQL** per i dati, su **DigitalOcean App
  Platform** con il database gestito (VADEMECUM §2). Un solo servizio web; il lavoro in background (controllo dei
  feed) arriverà con il passo 4 del backlog.
- Le pagine sono rese sul server e leggono il database direttamente (`src/lib/reader.ts`); i componenti con stato
  (menu, modali, preferenze) sono componenti client in `src/components/`.
- Cartelle:

  | Cartella | Contenuto |
  |:--|:--|
  | `src/app/` | pagine, layout, API (`api/health`), manifest, font (`fonts/`), stili (`styles/tokens.css`, `styles/app.css`) |
  | `src/components/` | componenti dell'interfaccia; `icons/` con le sole icone Font Awesome usate |
  | `src/lib/` | database, cifratura, migrazioni, query, formati, preferenze |
  | `src/data/` | dati inventati della demo e dell'ambiente di test |
  | `migrations/` | migrazioni SQL versionate (`NNNN_descrizione.sql`) |
  | `scripts/` | migrazioni, ambiente di test, demo, copia delle icone |
  | `tests/` | test unitari, di integrazione (database vero) ed end-to-end (Playwright) |
  | `.do/app.yaml` | spec di App Platform, senza segreti |

- Gli script in `scripts/` sono TypeScript eseguito direttamente da Node (≥ 22.18, *type stripping*): niente
  compilazione e lo stesso codice di `src/lib/`. Per questo gli import interni hanno l'estensione `.ts`.

## Setup locale (Mac)

1. Node 22, dalla 22.18 (`node -v`; `package.json` chiede `^22.18.0`).
2. PostgreSQL 16 o successivo, per esempio con [Postgres.app](https://postgresapp.com) o `brew install postgresql@16`
   (`brew services start postgresql@16`).
3. I database, uno per uso (gli script che cancellano i dati controllano il suffisso del nome):

   ```sh
   createdb rob_edicola_dev       # sviluppo
   createdb rob_edicola_test      # test automatici, svuotato a ogni esecuzione
   createdb rob_edicola_testenv   # ambiente di test completo (docs/test-environment.md)
   createdb rob_edicola_demo      # modalità demo (docs/demo.md)
   ```

4. `cp .env.example .env` e completa i valori. La chiave di cifratura si genera senza mostrarla (VADEMECUM §9.2):
   `openssl rand -base64 32 | tr -d '\n' | pbcopy`, poi si incolla in `APP_ENCRYPTION_KEY`.
5. `npm install`, `npm run db:migrate`, `npm run dev` e apri <http://localhost:3000>.

## Comandi

| Cosa | Comando |
|:--|:--|
| installare | `npm install` |
| avviare in sviluppo | `npm run dev` |
| build di produzione / avvio | `npm run build` / `npm start` |
| lint / tipi | `npm run lint` / `npm run typecheck` |
| test unitari e di integrazione | `npm test` |
| un test solo | `npx vitest run tests/unit/selection.test.ts` (o `-t "nome del test"`) |
| test end-to-end | `npm run test:e2e` (un file: `npx playwright test tests/e2e/shell.spec.ts`) |
| migrazioni / stato | `npm run db:migrate` / `npm run db:status` |
| ambiente di test | `DATABASE_URL=postgres://localhost:5432/rob_edicola_testenv npm run db:test-env` |
| demo | `DATABASE_URL=postgres://localhost:5432/rob_edicola_demo npm run db:demo` |
| icone | `npm run icons:copy` (legge il vademecum) |

## Test

- **Unitari** (`tests/unit/`): funzioni pure (selezione e pagine, formati, testo, cifratura, configurazione del database).
- **Integrazione** (`tests/integration/`): migrazioni, dati della demo e dell'ambiente di test, query dell'elenco, su un
  database PostgreSQL vero indicato da `TEST_DATABASE_URL` (deve finire con `_test`: viene svuotato). Senza la
  variabile questi test si saltano e lo dicono.
- **End-to-end** (`tests/e2e/`, Playwright): avvia l'app sul database `rob_edicola_testenv` (variabile
  `E2E_DATABASE_URL`) con i dati dell'ambiente di test e prova ossatura, temi chiaro e scuro, menu del profilo,
  preferenze, informazioni, guida, paginazione, 404, intestazioni di cache, telefono a 390 px senza scorrimento
  orizzontale. Lo script ricarica i dati prima di partire.

## Migrazioni

- Un file nuovo in `migrations/` con il numero successivo (`0002_descrizione.sql`). Ogni file è applicato una volta,
  nella sua transazione; il checksum impedisce di cambiare un file già applicato: per correggere se ne aggiunge un altro.
- Solo in avanti: niente migrazioni «indietro». Prima di un cambio che toglie dati, si fa il backup (guida admin).
- In produzione le applica il job `migrate` (PRE_DEPLOY) della spec prima di ogni deploy: se fallisce, il deploy si
  ferma e resta la versione di prima. Un lock consultivo evita due esecuzioni insieme.
- Ogni cambio della struttura aggiorna anche `docs/analysis.md` §6.

## Dati sensibili

- Gli indirizzi dei feed possono contenere token personali: si salvano solo cifrati (AES-256-GCM, `feed_url_enc`) con
  un'impronta HMAC per i doppioni (`feed_url_hash`), da chiavi derivate da `APP_ENCRYPTION_KEY` (`src/lib/crypto.ts`).
  Mai nei log, nei test o nelle schermate.
- Se la chiave cambia, gli indirizzi salvati non si leggono più: la rotazione andrà fatta con uno script che decifra con
  la vecchia e cifra con la nuova (da scrivere quando servirà).

## Interfaccia

- Regole in `ui.md` del vademecum; riferimento visivo <https://apps.omnidea.it/ui/>.
- Token in `src/app/styles/tokens.css`, scritti una volta con `light-dark()`: il tema lo sceglie `color-scheme` da
  `data-theme` su `<html>`, che il server imposta dal cookie prima che la pagina si disegni (niente lampi).
  «Riduci le animazioni» porta a zero i token del movimento.
- Colore del marchio (proposta da confermare): ruggine `#C2410C` nel tema chiaro (testo bianco 5,2:1, linea sulla barra
  3,3:1), `#F0743A` nel tema scuro con il testo scuro sopra (6,1:1; come link su `#1F2023` 5,6:1).
- Font Arimo (testi) e Archivo stretto a 72%, peso 750 (titoli e numeri), ospitati in WOFF2 con i soli caratteri
  latini, generati dai font del vademecum con `pyftsubset` (Archivo prima ridotto all'istanza `wdth=72 wght=750` con
  `fonttools varLib.instancer`). Licenze OFL accanto ai file.
- Icone: solo quelle usate, copiate dal vademecum con `npm run icons:copy` in
  `src/components/icons/icons.generated.ts` (licenza commerciale Omnidea: mai il set intero nel repo). Per aggiungerne
  una si aggiunge il nome in `scripts/copy-icons.mjs` e si rilancia.
- Icone dell'app in `public/`, generate con `node scripts/make-icons.mjs edicola <cartella>` (anche `--webapp`) del
  vademecum, dopo aver aggiunto la voce `edicola` in `brand/apps.json` (da fare nel repo del vademecum quando il colore
  è confermato).

## Deploy

- Solo con il push su `main`: App Platform fa build e deploy da solo (VADEMECUM §2). Mai deploy manuali.
- Ogni deploy riavvia il processo: il lavoro in background (dal passo 4) userà presa atomica e battito nel database.
- Versione in `package.json` (VADEMECUM §3.4): correzioni alzano il terzo numero, funzioni nuove il secondo.

## Convenzioni

- Codice, nomi di tabelle e colonne in inglese; documentazione e testi dell'interfaccia in italiano; commit in inglese.
- Le guide (`docs/guides/`) si aggiornano nello stesso commit del cambiamento, in italiano e in inglese.
