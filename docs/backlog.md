# Backlog

## Passi per l'utente
- [ ] Rivedere e unire prima la PR dell'analisi, poi quella dello scheletro (dopo la verifica sul Mac, VADEMECUM §10.14).
- [ ] Confermare o cambiare le proposte dello scheletro: interfaccia in italiano; nome nella barra «rob-edicola»
      (sulla Home «Edicola»).
- [ ] Chiedere all'admin l'app `rob-edicola` su DigitalOcean App Platform collegata a questo repo, il database
      PostgreSQL gestito `rob-edicola` e il dominio `edicola.dev.omnidea.it` (VADEMECUM §2): passi esatti in
      `docs/guides/admin.it.md` («Installazione»), spec in `.do/app.yaml`, segreto `APP_ENCRYPTION_KEY` da generare e
      conservare.
- [ ] Decidere con l'admin dove ospitare la demo su DigitalOcean (app e database `…-demo` separati) o se resta in locale.
- [ ] Verificare il costo mensile sul listino DigitalOcean (stima circa 20 €/mese).
- [ ] Tenere l'export OPML di Feedly fuori dal repo: si importa dall'app quando c'è l'import (contiene token).

## Da fare in sviluppo (ordine in docs/analysis.md §7)
- [ ] 1. Scheletro Next.js, deploy di sviluppo, ambiente di test (§3.6), modalità demo (§3.7), le tre guide in
      italiano e inglese in `docs/guides/` (§7).
      **Stato (2026-12-05, sessione cloud):** codice, migrazioni, ambiente di test, demo, interfaccia, guide e test
      fatti, in pull request. Manca quanto sotto, in «Non fatto in cloud»; il ciclo si chiude con la verifica sul Mac,
      il primo deploy e la conferma dell'utente (§3.4).
- [ ] 2. Accesso con passkey.
- [ ] 3. Cartelle e feed, import OPML.
- [ ] 4. Controllo dei feed in background.
- [ ] 5. Lettura: elenchi, viewer, letto/non letto, conteggi.
- [ ] 6. Articolo completo in modalità lettura.
- [ ] 7. Stella e pulizia giornaliera.
- [ ] 8. PWA installabile e lettura offline.
- [ ] 9. Notifiche push e badge.
- [ ] 10. Export OPML.

## Richieste nuove, da analizzare (VADEMECUM §3.1, §3.4)
- [ ] **Notizie nascoste e gusti** (chiesta dall'utente il 2026-12-06): un tasto per nascondere una notizia che non
      interessa; l'app impara i gusti e non propone più notizie simili; una sezione con le regole salvate, che si
      possono cancellare, e il numero di notizie nascoste da ognuna. Analisi in corso con l'utente (come «impara»,
      cosa conta come notizia simile, dove si vedono le nascoste); poi oggetti, relazioni e flussi in
      `docs/analysis.md` da approvare, e la posizione nell'ordine di sviluppo (§7). Si comincia dopo la chiusura del
      passo 1.

## Rimandati a un passo successivo (con il motivo)
- Preferenze (tema, animazioni) salvate nell'account e non solo nel browser (ui.md §2, §8): servono l'accesso → passo 2.
- Voci *Novità* (dal changelog) ed *Esci* nel menu del profilo, pagina di accesso con il link alla guida (ui.md §1,
  VADEMECUM §7): con l'accesso → passo 2.
- Controllo delle versioni nuove all'avvio, al rientro e ogni 15 minuti (ui.md §1, «cache e versioni nuove»): con la
  webapp installabile → passo 8.
- Lettore della notizia (terza colonna su Mac, pila elenco → articolo su iPhone con le azioni in fondo, come il
  prototipo approvato), letto/non letto, sanificazione dell'HTML da mostrare: passo 5 (ora l'elenco mostra solo testo).
- Script delle schermate dimostrative (VADEMECUM §7): quando l'interfaccia avrà le funzioni principali.
- Uscita animata più rapida di menu e modali (ui.md §8): ora si chiudono senza animazione.

## Non fatto in cloud
- Primo deploy su App Platform e verifica su `edicola.dev.omnidea.it`: `/api/health`, riga versione · regione
  («EU · Francoforte»), build in *Informazioni* (variabile `${_self.COMMIT_HASH}`: documentata, da verificare), job
  `migrate` nei log. Dal cloud non ci sono `doctl`, token né accesso all'account DigitalOcean.
- `doctl apps spec validate .do/app.yaml`: serve il token di DigitalOcean.
- Prove su Safari per Mac e su iPhone (i test end-to-end qui girano solo su Chromium): temi, menu da ☰, «Aggiungi a
  Home» e «Aggiungi al Dock» con l'icona e il nome breve «Edicola», icona nel Dock con l'aspetto scuro di macOS 26.
  Dal Mac anche `npx playwright install webkit` e i test end-to-end su WebKit.
- Prova a mano con il database spento (docs/test-environment.md, «Passi a mano»).
- Verifica che i 18 feed pubblici dell'OPML rispondano (e quali restano solo `http`): dalla sessione cloud dell'analisi
  la rete verso quei siti era bloccata (2026-12-05). Si fa all'import o dal Mac.
