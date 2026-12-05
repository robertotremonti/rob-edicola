# Modalità demo

VADEMECUM §3.7. Dati **inventati ma plausibili**, come li vedrebbe chi usa l'app dopo qualche settimana: testate
locali, tecnologia, cucina e bicicletta, su domini `.example`. Mai dati veri, nemmeno i feed dell'OPML.

## Come si prepara

- Un database dedicato il cui nome **finisce con `_demo`** (in locale `rob_edicola_demo`): lo script si rifiuta di
  lavorare su altri database, perché cancella i dati.
- Dati in `src/data/demo.ts`: 3 cartelle (Notizie, Tecnologia, Tempo libero) e un feed fuori cartella, 8 feed,
  24 notizie, 6 con la stella (una di un feed già cancellato, «Rivista Vela»). Le date sono relative al momento del
  caricamento, così la demo sembra sempre «di oggi».
- Caricare o riportare allo stato iniziale, prima e dopo ogni presentazione:

  ```sh
  DATABASE_URL=postgres://localhost:5432/rob_edicola_demo npm run db:demo
  ```

- Avviare l'app con `DEMO_MODE=1`, che mostra il banner «Modalità demo: feed e notizie sono inventati»:

  ```sh
  DATABASE_URL=postgres://localhost:5432/rob_edicola_demo DEMO_MODE=1 OWNER_NAME="Marta Rossi" npm run dev
  ```

## Utenti per ruolo

Un solo ruolo: l'app ha un unico utente. Con l'accesso con passkey (passo 2) la demo avrà il suo dispositivo
registrato; nessuna password da conservare.

## Cosa mostrare, in quest'ordine

1. **Il colpo d'occhio**: menu a sinistra con le cartelle e i numeri delle non lette; «Tutte le notizie» con le più
   recenti in alto («20 min fa», «ieri alle …»).
2. **Una cartella e un feed**: «Notizie» → «Gazzetta del Borgo»; il numero accanto al feed coincide con l'elenco.
3. **Con stella**: le notizie tenute, anche quella di «Rivista Vela», il cui feed non c'è più.
4. **Temi**: menu del profilo → Impostazioni → Scuro, poi Automatico.
5. **Telefono**: la stessa pagina a 390 px, il menu da ☰.
6. **Informazioni e guida**: versione e regione, *Copia*, poi la guida.

Ogni funzionalità nuova aggiunge qui i suoi dati e il suo passo, nello stesso ciclo (VADEMECUM §3.4).

## Dove gira

In locale per ora. Un'installazione dimostrativa su DigitalOcean (app e database `…-demo` separati da quelli veri) è da
decidere con l'admin: è nel backlog.
