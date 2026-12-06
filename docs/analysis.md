# rob-edicola: analisi

Stato: analisi e scheletro **approvati dall'utente il 2026-12-05** (VADEMECUM §3.1).
Ultimo aggiornamento: 2026-12-06: requisito 13 (notizie nascoste e regole), **approvato dall'utente il 2026-12-06**;
le parti nuove sono segnate «(req. 13)».

## 1. Obiettivo
Sostituire Reeder (iOS e macOS), passato ad abbonamento; la versione precedente ha bug e non è più supportata.
Un server sempre acceso scarica le notizie dei siti seguiti; una webapp installabile su iPhone e Mac le mostra,
tiene lo stato letto/non letto e il numero dei non letti nel badge.

## 2. Nome e infrastruttura
- Nome: **`rob-edicola`** (decisione dell'utente, 2026-12-05), uguale ovunque (§1):
  - repo privato `robertotremonti/rob-edicola`, creato dall'utente nel suo account GitHub;
  - app `rob-edicola` su DigitalOcean App Platform e database PostgreSQL gestito `rob-edicola` (§2), creati dall'admin;
  - dominio di sviluppo `edicola.dev.omnidea.it`; il dominio di produzione si sceglie più avanti.
- Costo indicativo circa 20 €/mese (app + database), da verificare sul listino DigitalOcean.
- Utente unico: niente account multipli né chiave dell'account sulle tabelle (§3.3 la chiede per i dati di più clienti).

- Tecnologia: **Next.js + PostgreSQL** (decisione dell'utente, 2026-12-05).

## 3. Requisiti
1. **Raccolta continua**: il server scarica i feed anche con i dispositivi spenti o offline.
2. **Cartelle**: feed raggruppati in cartelle, con i non letti per cartella e per feed.
3. **Letto/non letto**, sincronizzato tra iPhone e Mac; badge con il numero dei non letti.
4. **Viewer interno** con testo e immagini del feed.
5. **Articolo completo**: il server lo estrae in modalità lettura (Readability) all'arrivo della notizia, così è
   pronto subito e resta anche se il sito lo cambia; le immagini restano sul sito d'origine. Resta il pulsante per
   aprire l'articolo sul sito.
6. **Conservazione**: lette cancellate dopo 30 giorni, non lette dopo 90; quelle con la **stella** restano per sempre.
   Per ora solo la stella, niente etichette né «da leggere dopo» (da confermare).
7. **Lettura offline delle non lette**: a ogni apertura con la rete l'app salva sul dispositivo il testo delle non
   lette (senza immagini); letture e stelle fatte offline si sincronizzano al ritorno della rete.
8. **Accesso con passkey** (Face ID / Touch ID): il primo dispositivo si registra con un codice di attivazione monouso
   (segreto nelle variabili cifrate, §4); gli altri dispositivi si aggiungono da uno già registrato; sessioni lunghe e
   revocabili.
9. **Notifiche push e badge ad app chiusa**: su iOS/macOS una webapp aggiorna il badge da chiusa solo con una notifica
   visibile, quindi:
   - notifica a ogni notizia per i **feed scelti** (impostazione per feed), con limite di frequenza e mai nelle ore di
     silenzio (es. 22-7);
   - **riepilogo** «N notizie nuove» a orari configurabili (es. 8, 13, 19);
   - ogni notifica porta il numero dei non letti e aggiorna il badge; aprendo l'app il badge si ricalcola.
10. **Import OPML** (lista di partenza: export di Feedly, 20 feed in 4 cartelle: News 6, Personal 9, Torrent 2,
    Work 3) ed **export OPML**.
11. **Interfaccia secondo `ui.md`**, temi chiaro e scuro, riferimento apps.omnidea.it/ui/. Nome e grafica originali.
    Layout: su Mac tre colonne (cartelle e feed, elenco notizie, articolo); su iPhone navigazione a pila
    (elenco con le cartelle in alto → articolo), con le azioni principali in fondo allo schermo. Guida raggiungibile
    dal menu e dalla pagina di accesso (§7). Prototipo approvato dall'utente il 2026-12-05:
    https://claude.ai/artifact/5fRwAsE3sV5W1AdZdDEhbD (web su Mac, iPhone elenco e articolo, icona).
12. **Colore e icona** (scelti dall'utente il 2026-12-05): arancio dei feed RSS. Riga sotto la barra `#F76707`; marchio
    nel tema chiaro `#C2410C` con testo bianco (pulsanti, badge dei non letti, selezione, link); nel tema scuro
    `#FF8A3D` con testo scuro. Icona: glifo `newspaper` bianco sul gradiente `#FFA94D` → `#F76707` → `#C2410C`, voce
    `edicola` di `brand/apps.json` nel vademecum; i file generati sono in `public/icons/`.

13. **Notizie nascoste e regole** (chiesto dall'utente il 2026-12-06; analisi con l'utente lo stesso giorno,
    approvato il 2026-12-06). Su ogni notizia un tasto **Nascondi**: la notizia sparisce subito da elenchi, contatori, badge e
    notifiche, con *Annulla* nel toast. Sotto compare la **proposta di una regola**, facoltativa (*Non ora*), così
    l'app impara i gusti in modo leggibile, senza AI:
    - **criteri**, uno per regola: parole nel titolo; parole nel titolo o nel testo (riassunto del feed); categoria
      della notizia indicata dal feed; autore. La proposta suggerisce le parole significative del titolo (senza
      articoli, preposizioni e simili), la categoria e l'autore della notizia; si sceglie e si corregge prima di
      confermare. Più parole in una regola devono esserci **tutte**, come **parole intere** («calcio» non trova
      «calciomercato»), senza distinguere maiuscole e accenti (decisioni dell'utente, 2026-12-06). Non si propongono
      le parole vuote dell'italiano (articoli, preposizioni anche articolate, congiunzioni, pronomi, ausiliari);
      l'elenco sta nel codice e si può sempre scrivere a mano una parola non proposta;
    - **ambito**, scelto ogni volta: solo questo feed (predefinito), questa cartella, tutti i feed. Categoria e autore
      valgono sempre solo nel feed della notizia;
    - una regola nuova nasconde subito anche le **non lette già arrivate** che la soddisfano, e il toast dice quante;
    - **mai** le notizie con la stella, né quelle già lette;
    - le nascoste vanno nella sezione **Nascoste**, con la regola che le ha nascoste (o «a mano») e *Mostra di nuovo*;
      una notizia mostrata di nuovo non viene più nascosta da nessuna regola. Seguono la pulizia delle lette
      (30 giorni dal momento in cui sono state nascoste);
    - la sezione **Regole** elenca le regole con criterio, ambito, data e **quante notizie ha nascosto** in tutto (il
      numero resta anche dopo la pulizia), più il totale delle nascoste a mano. Le regole **si cancellano** (con
      conferma) e non si modificano né si sospendono: per cambiarne una la si cancella e se ne crea un'altra.
      Cancellata una regola, le notizie che aveva nascosto e che sono ancora presenti tornano tra le non lette (se
      non le nasconde anche un'altra regola).

## 4. Volumi stimati
- 20 feed, alcuni molto attivi (ANSA, Il Sole 24 Ore, Il Gazzettino): stima 150-400 notizie al giorno.
- Con il testo completo (circa 10-20 KB a notizia) e la conservazione del requisito 6: database sotto 1 GB.
- Controllo dei feed ogni 15-30 minuti, con richieste condizionali (ETag / Last-Modified).

## 5. Sicurezza e note dall'OPML
- Due feed (cartella Torrent) hanno nell'indirizzo **token personali**: sono segreti (§4). L'OPML non va nel repo; gli
  indirizzi dei feed si salvano **cifrati a riposo**, con un hash per controllare i doppioni, e non finiscono nei log.
- **Link esterni** (§4): solo `https` sulla 443, controllo DNS contro loopback, reti private e metadati del cloud a ogni
  redirect (max 3), timeout, dimensione massima, solo i tipi di contenuto attesi. Vale per feed, articoli e immagini.
  11 indirizzi dell'OPML sono `http://`: si prova la versione `https`; un feed solo `http` viene rifiutato e segnalato
  all'import (eccezione solo se decisa dall'utente).
- L'HTML dei feed e degli articoli è **sanificato** prima di mostrarlo (niente script, iframe, eventi); le immagini dei
  siti si caricano senza inviare il referrer.
- Alcuni feed potrebbero non esistere più (es. `mattinopadova.gelocal.it`). Non verificato: dalla sessione cloud la rete
  verso quei siti è bloccata (backlog, verifica sul Mac o all'import).

## 6. Scheletro della struttura (§3.1, §3.3)

### Oggetti
- **folder** (cartella): id, nome, posizione.
- **feed**: id, folder_id (→ folder, facoltativo), titolo, url_feed (cifrato), url_feed_hash (UNIQUE), url_sito,
  notifica (sì/no), etag, last_modified, ultimo_controllo, prossimo_controllo, stato (enum: attivo, in_errore,
  sospeso), errori_consecutivi, ultimo_errore, creato_il.
- **article** (notizia): id, feed_id (→ feed, vuoto se il feed è stato cancellato), fonte (nome del feed), guid, url, titolo, autore, riassunto_html, immagine_url, pubblicato_il,
  arrivato_il, contenuto_html (estratto), stato_estrazione (enum: da_fare, fatta, fallita, non_disponibile),
  letto_il (vuoto = non letto), stella_il (vuoto = senza stella). UNIQUE (feed_id, guid).
  Req. 13: categorie (elenco dei testi indicati dal feed), nascosta_il (vuoto = visibile), nascosta_da_regola_id
  (→ hide_rule, facoltativo: vuoto con nascosta_il pieno = nascosta a mano), mostrata_di_nuovo_il (le regole non la
  nascondono più).
- **hide_rule** (regola per nascondere, req. 13): id, criterio (enum: parole_titolo, parole_titolo_testo, categoria,
  autore), valore (parole normalizzate, categoria o autore), ambito (enum: feed, cartella, tutti), feed_id (→ feed,
  per ambito feed), folder_id (→ folder, per ambito cartella), notizie_nascoste (contatore), ultima_volta_il,
  creata_il. UNIQUE (criterio, valore, ambito, feed_id, folder_id).
- **hidden_stats** (una riga, req. 13): nascoste_a_mano (contatore), per il totale nella sezione Regole.
- **device** (dispositivo con passkey): id, nome (es. «iPhone di Roberto»), credential_id (UNIQUE), chiave_pubblica,
  contatore, creato_il, ultimo_uso.
- **session**: id, device_id (→ device), token_hash, scade_il, revocata_il.
- **push_subscription**: id, device_id (→ device), endpoint (UNIQUE), chiavi (cifrate), creata_il.
- **settings** (una riga): ore di silenzio (inizio, fine), orari del riepilogo, limite di notifiche per ora,
  intervallo di controllo dei feed.
- **notification_log** (solo aggiunta): id, tipo (enum: feed, riepilogo), article_id (facoltativo), inviata_il, esito,
  errore.
- **job** (lavori in background, §2): id, tipo (enum: controllo_feed, estrazione, riepilogo, pulizia), preso_il,
  battito_il, tentativi, stato.

### Relazioni
- folder 1 → molti feed (feed.folder_id, indice). Cancellare una cartella sposta i feed fuori cartella, non li cancella.
- feed 1 → molti article (article.feed_id, indice, facoltativo): cancellare un feed cancella le sue notizie **tranne
  quelle con la stella**, che restano senza feed con il nome della fonte copiato sulla notizia (article.fonte)
  (decisione dell'utente, 2026-12-05).
- hide_rule → feed e hide_rule → folder (req. 13), molti a uno con indice: cancellare il feed o la cartella cancella
  le sue regole (composizione), con lo stesso effetto della cancellazione di una regola.
- hide_rule 1 → molti article (article.nascosta_da_regola_id, indice): cancellare la regola rimette visibili le sue
  notizie ancora presenti, poi la chiave diventa vuota.
- device 1 → molti session e 1 → molti push_subscription, composizione (revocare un dispositivo cancella sessioni e
  iscrizioni push).
- Indici: article (letto_il, pubblicato_il) per l'elenco dei non letti, article (stella_il), feed (prossimo_controllo).

### Flussi
1. **Primo accesso**: l'utente apre l'app, inserisce il codice di attivazione, registra la passkey del dispositivo;
   il codice non vale più.
2. **Nuovo dispositivo**: da un dispositivo registrato si genera un codice temporaneo (10 minuti); il nuovo dispositivo
   lo inserisce e registra la sua passkey.
3. **Import OPML**: l'utente carica il file; l'app mostra l'anteprima (cartelle, feed, doppioni, indirizzi `http`);
   alla conferma crea cartelle e feed, controlla subito ogni feed e mostra quali non rispondono.
4. **Controllo dei feed** (ogni pochi minuti): il server prende con una presa atomica i feed con prossimo_controllo
   scaduto, li scarica con richiesta condizionale, salva le notizie nuove (guid non visto), mette in coda l'estrazione,
   calcola il prossimo controllo; in errore aumenta l'attesa e dopo molti errori sospende il feed e lo segnala.
5. **Estrazione**: per ogni notizia nuova il server scarica la pagina (regole §4), estrae il testo con Readability, lo
   sanifica e lo salva; se fallisce resta il riassunto del feed.
6. **Notifica di un feed importante**: notizia nuova in un feed con notifica attiva → se non è ora di silenzio e il
   limite non è superato, notifica con titolo e numero dei non letti; altrimenti confluisce nel riepilogo.
7. **Riepilogo**: all'orario configurato, se ci sono notizie nuove dall'ultimo riepilogo, notifica «N notizie nuove».
8. **Lettura**: l'utente sceglie tutte / una cartella / un feed / con stella; vede l'elenco paginato dei non letti (o di
   tutte); apre una notizia → viewer con il contenuto del feed, passaggio alla modalità lettura (testo estratto) o
   apertura sul sito; aprendola diventa letta. Azioni: segna come non letta, stella, segna tutte come lette (fino alla
   notizia visibile, con annulla).
9. **Offline**: all'apertura con la rete l'app salva in locale le non lette e il loro testo; offline le azioni vanno in
   una coda locale con data e ora; al ritorno della rete la coda si invia e il server applica la più recente.
10. **Pulizia** (una volta al giorno): cancella le lette da più di 30 giorni e le non lette da più di 90, tranne quelle
    con la stella (req. 13: le nascoste come le lette, 30 giorni da nascosta_il); cancella sessioni scadute e iscrizioni push non più valide.
11. **Export OPML**: scarica la lista di cartelle e feed (contiene i token dei feed: si avvisa l'utente).
12. **Nascondere una notizia** (req. 13): l'utente preme *Nascondi* → nascosta_il = adesso, senza regola; contatore
    delle nascoste a mano +1; toast con *Annulla* (annulla tutto, contatore compreso); proposta della regola sotto.
13. **Creare una regola** (req. 13): l'utente sceglie criterio, valori e ambito e conferma → si salva la regola; in
    una transazione si nascondono le non lette, senza stella e mai mostrate di nuovo, che la soddisfano (la notizia
    da cui è nata passa da «a mano» a questa regola: il contatore a mano scende di uno); il contatore della regola
    sale di quante ne ha nascoste; toast «N notizie nascoste» con *Annulla* (cancella la regola, flusso 15).
14. **Regole all'arrivo** (req. 13, dentro il flusso 4): per ogni notizia nuova, prima dei conteggi e delle notifiche,
    si controllano le regole del suo feed, della sua cartella e di tutti i feed; alla prima che la soddisfa la notizia
    nasce nascosta, la regola conta +1 e ultima_volta_il = adesso. Le nascoste non entrano in notifiche, riepilogo e
    badge.
15. **Cancellare una regola** (req. 13): conferma nella modale («Cancelli la regola? N notizie tornano tra le non
    lette»); in una transazione le notizie ancora presenti nascoste da quella regola si ricontrollano con le altre
    regole: se un'altra le soddisfa passano a quella, altrimenti tornano visibili; poi la regola si cancella.
16. **Mostrare di nuovo** (req. 13): dalla sezione Nascoste, *Mostra di nuovo* → nascosta_il e regola vuoti,
    mostrata_di_nuovo_il = adesso; il contatore della regola non scende (conta quante ne ha nascoste). Mettere la stella
    a una nascosta la mostra di nuovo.

## 7. Ordine di sviluppo proposto (§3.4, una funzionalità alla volta)
1. Scheletro dell'app, deploy su `edicola.dev.omnidea.it`, ambiente di test (§3.6) e modalità demo (§3.7).
2. Accesso con passkey (flussi 1 e 2).
3. Cartelle e feed: gestione a mano e import OPML (flusso 3).
4. Controllo dei feed in background (flusso 4); salva anche le categorie delle notizie (serviranno al req. 13).
5. Lettura: elenchi, viewer, letto/non letto, conteggi (flusso 8).
6. Articolo completo in modalità lettura (flusso 5).
7. Stella e pulizia (flusso 10).
8. Notizie nascoste e regole (req. 13, flussi 12-16): subito dopo la lettura e la stella, perché serve il
   tasto sulla notizia, e prima dell'offline e delle notifiche, così quelle tengono già conto delle nascoste.
9. Webapp installabile e lettura offline (flusso 9; anche *Nascondi* va nella coda delle azioni offline).
10. Notifiche push e badge (flussi 6 e 7).
11. Export OPML (flusso 11).

## 8. Domande aperte
- Etichette o «da leggere dopo» oltre alla stella: per ora no.
- Dominio di produzione.
