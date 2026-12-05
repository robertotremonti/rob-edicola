# Ambiente di test completo

VADEMECUM §3.6. Serve a provare **tutte** le funzionalità in un solo posto, come le userebbe chi usa l'app, con i casi
limite. Non è la demo (docs/demo.md): qui ci sono apposta dati sbagliati ed errori.

## Cosa contiene

- Un database PostgreSQL dedicato, il cui nome **finisce con `_testenv`** (in locale `rob_edicola_testenv`): lo script
  si rifiuta di lavorare su database con altri nomi, perché cancella i dati.
- I dati inventati di `src/data/test-env.ts`: 4 cartelle, 9 feed, 76 notizie, su domini `.example`.
- Si ricrea con uno script che si può rilanciare senza duplicare nulla (cancella e ricarica in una transazione):

  ```sh
  DATABASE_URL=postgres://localhost:5432/rob_edicola_testenv npm run db:test-env
  ```

  e si guarda con l'app avviata su quel database:

  ```sh
  DATABASE_URL=postgres://localhost:5432/rob_edicola_testenv npm run dev
  ```

  (`APP_ENCRYPTION_KEY` deve essere la stessa dello script: quella del `.env`.)
- I test end-to-end (`npm run test:e2e`) ricaricano questo ambiente e lo percorrono da soli (`tests/e2e/shell.spec.ts`).

## Funzionalità → dove si prova → come → risultato atteso

| Funzionalità | Dove | Come | Risultato atteso |
|:--|:--|:--|:--|
| Menu laterale e contatori | home | guardare il menu | «Tutte le notizie» col totale dei non letti; ogni cartella con la somma dei suoi feed; «Con stella» 2 (neutro) |
| Cartella vuota | «Cartella vuota» | guardare il menu | nessun feed sotto, nessun numero |
| Cartella tutta letta | «Tutto letto» | aprirla | stato vuoto «Tutto letto», nessun numero nel menu |
| Feed fuori cartella | gruppo «Fuori cartella» | guardare il menu | «Feed fuori cartella» con 2 |
| Feed in errore / sospeso | «Feed in errore», «Feed sospeso» | guardare il menu | cerchio rosso / triangolo giallo; lo screen reader dice «in errore» / «sospeso» |
| Nome lungo | cartella «Àccènti e un nome…» | menu stretto e telefono | nome tagliato con i puntini, niente scorrimento orizzontale |
| Paginazione | «Feed con 60 notizie» | *Successiva*, numeri, `?pagina=99` | 25 per pagina, «Notizie 26–50 di 60 · pagina 2 di 3», oltre l'ultima mostra l'ultima |
| HTML nel feed | «Feed con HTML insidioso» | aprire | titolo con i tag mostrati come testo, anteprima senza script e con l'emoji, nessuna finestra |
| Notizia senza titolo | stesso feed | guardare | «Senza titolo» in corsivo |
| Notizia senza data / nel futuro | stesso feed | guardare | senza data: ora di arrivo; nel futuro: data per esteso |
| Titolo lunghissimo | stesso feed | telefono | va a capo, niente scorrimento orizzontale |
| Feed con token | «Feed con token nell'indirizzo» | database: `SELECT feed_url_enc FROM feed` | l'indirizzo non è leggibile; nessun token nei log |
| Guid ripetuto | «Stesso guid di un altro feed» | guardare | ammesso: notizie distinte per feed |
| Stella di un feed cancellato | «Con stella» | aprire | c'è «Notizia con stella di un feed cancellato», fonte «Feed cancellato» |
| Feed o cartella inesistenti | `/?feed=999999` | aprire | pagina 404 «Pagina non trovata» |
| Tema | menu del profilo → Impostazioni | Chiaro, Scuro, Automatico; ricaricare | cambio immediato senza lampi; resta dopo il ricaricamento |
| Riduci le animazioni | stesso riquadro | interruttore | «Acceso»; nessuna dissolvenza nelle modali |
| Informazioni | menu del profilo → Informazioni | *Copia* | versione, regione, build; «Copiato» per 2 secondi |
| Guida | menu del profilo → Guida | aprire anche quella dell'amministratore | testo di `docs/guides/*.it.md` |
| Telefono | finestra a 390 px | ☰, Esc, scelta di una voce | il menu si apre e si chiude; nessuno scorrimento orizzontale |
| Tastiera | ovunque | Tab, frecce nel menu, Esc | «Vai al contenuto» al primo Tab; fuoco che torna all'avatar |
| Salute | `/api/health` | aprire | `{"status":"ok", …}`; con il database spento sempre 200 con `"database":"unreachable"` e nel menu «Non riesco a leggere i feed» |

## Passi a mano

- **Database spento**: fermare PostgreSQL (`brew services stop postgresql@16`), ricaricare la pagina: il menu laterale
  mostra l'errore, la guida si apre lo stesso, `/api/health` risponde 200 con `"database":"unreachable"`. Poi riavviarlo.
- **Safari e iPhone**: le stesse prove su Safari per Mac e su iPhone (i test automatici usano Chromium).
- **Prima di ogni rilascio** si ripassa tutta la tabella, non solo la funzionalità nuova.
