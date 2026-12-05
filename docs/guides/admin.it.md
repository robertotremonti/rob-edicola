# rob-edicola: guida per l'amministratore

L'app gira su **DigitalOcean App Platform** (regione Francoforte) con un database **PostgreSQL gestito**. Tutto si
configura su DigitalOcean; il codice arriva solo dal repo GitHub `robertotremonti/rob-edicola`, ramo `main`.

## Installazione (una volta, admin)

Nomi uguali ovunque (VADEMECUM §1): app, cluster, database e utente si chiamano `rob-edicola`.

1. **Cluster PostgreSQL** `rob-edicola` nella regione `fra1` (per esempio `db-s-1vcpu-1gb`, PostgreSQL 16 o successivo).
2. **Database e utente**: App Platform non li crea in un cluster esistente (VADEMECUM §2):

   ```sh
   doctl databases db create <id-cluster> rob-edicola
   doctl databases user create <id-cluster> rob-edicola
   ```

3. **Proprietà dello schema** (PostgreSQL 15 e successivi), con l'utente `doadmin`:

   ```sql
   ALTER DATABASE "rob-edicola" OWNER TO "rob-edicola";
   \c "rob-edicola"
   ALTER SCHEMA public OWNER TO "rob-edicola";
   ```

4. **App**: `doctl apps create --spec .do/app.yaml` dalla cartella del repo. La spec collega il repo (deploy a ogni push
   su `main`), il job delle migrazioni, il database e il dominio `edicola.dev.omnidea.it` (zona `dev.omnidea.it`, già
   su DigitalOcean).
5. **Segreto** `APP_ENCRYPTION_KEY` (32 byte in base64), da impostare cifrato nel pannello dell'app (Settings → web →
   Environment Variables, *Encrypt*). Si genera senza mostrarlo: `openssl rand -base64 32 | tr -d '\n' | pbcopy`.
   **Va conservato** (per esempio nel gestore delle password): senza, gli indirizzi dei feed salvati non si leggono più.
6. Primo deploy: dal pannello o con un push su `main`. Il job `migrate` crea le tabelle, poi parte il servizio web.

## Configurazione

| Variabile | Dove | A cosa serve |
|:--|:--|:--|
| `DATABASE_URL` | spec, `${db.DATABASE_URL}` | connessione al database |
| `DATABASE_CA_CERT` | spec, `${db.CA_CERT}` | certificato per la connessione cifrata verificata |
| `APP_ENCRYPTION_KEY` | pannello, cifrata | cifratura degli indirizzi dei feed |
| `APP_REGION` | spec | regione mostrata nell'app («EU · Francoforte») |
| `APP_TIMEZONE` | spec | fuso orario delle date (`Europe/Rome`) |
| `COMMIT_HASH` | spec, `${_self.COMMIT_HASH}` | build mostrata in *Informazioni* |
| `DEMO_MODE` | spec | `1` solo per un'installazione dimostrativa |
| `OWNER_NAME` | facoltativa | nome mostrato nel menu del profilo (di base «Lettore») |

**Modificare la spec**: si parte da quella live (`doctl apps spec get <id-app> > live.yaml`), non da quella nel repo, che
non contiene i segreti cifrati; si modifica e si applica con `doctl apps update <id-app> --spec live.yaml`. Poi si
riporta la stessa modifica (senza segreti) in `.do/app.yaml`.

## Account e permessi

- Un solo utente. Fino al passo 2 del backlog (accesso con passkey) l'app non chiede l'accesso: nel frattempo contiene
  solo dati inventati, mai i feed veri.
- Su DigitalOcean: l'app e il database li gestisce l'admin; il database accetta connessioni solo dall'app (*trusted
  sources*).

## Backup

- Il database gestito ha i backup giornalieri automatici e il ripristino a un momento preciso degli ultimi 7 giorni
  (pannello del database → Backups): il ripristino crea un cluster nuovo.
- Prima di una migrazione che toglie dati, un backup in più: `pg_dump` dal Mac con l'IP temporaneamente tra le
  *trusted sources* (VADEMECUM §2), oppure un fork del cluster.
- La chiave `APP_ENCRYPTION_KEY` fa parte del backup: senza la chiave, gli indirizzi dei feed nel backup non servono.

## Aggiornamenti

- Ogni push su `main` fa build e deploy: prima il job `migrate` applica le migrazioni nuove, poi il servizio web nuovo
  prende il posto del vecchio quando il controllo di salute risponde. Se le migrazioni o il controllo falliscono, resta
  la versione di prima.
- La versione dell'app è in *Informazioni* (menu del profilo) e in fondo al menu laterale.

## Monitoraggio

- **Salute**: `https://edicola.dev.omnidea.it/api/health` dice se l'app è viva: risponde sempre `200` con versione,
  regione, commit e lo stato del database (`"database": "ok"` o `"unreachable"`, `"status": "ok"` o `"degraded"`).
  App Platform lo controlla ogni 30 secondi; con il database in manutenzione l'app non viene riavviata a ripetizione.
- **Avvisi**: deploy fallito e dominio non configurato (spec, `alerts`), via email all'account DigitalOcean.
- **Log**: `doctl apps logs <id-app> web --type run` (servizio) e `doctl apps logs <id-app> migrate --type run` (job).

## Risoluzione dei problemi

| Sintomo | Causa probabile | Cosa fare |
|:--|:--|:--|
| deploy fallito, «database user not found» | utente non creato nel cluster | passo 2 dell'installazione |
| il job `migrate` fallisce con «permission denied for schema public» | proprietà dello schema | passo 3 dell'installazione |
| il job `migrate` dice che una migrazione «è cambiata» | un file di `migrations/` già applicato è stato modificato | ripristinare il file e aggiungere una migrazione nuova |
| `/api/health` dice `"database": "unreachable"` | database non raggiungibile | stato del cluster, *trusted sources*, log del servizio |
| il menu laterale dice «Non riesco a leggere i feed» | come sopra | come sopra |
| errore sugli indirizzi dei feed | `APP_ENCRYPTION_KEY` mancante o diversa | rimettere la chiave conservata |

## Demo e ambiente di test

- **Demo** (VADEMECUM §3.7): un'installazione con `DEMO_MODE=1` e un database il cui nome finisce con `-demo` o `_demo`,
  ricaricato con `npm run db:demo` (docs/demo.md). Dove ospitarla su DigitalOcean è da decidere (backlog).
- **Ambiente di test** (VADEMECUM §3.6): database `…_testenv` ricaricato con `npm run db:test-env`
  (docs/test-environment.md). Gli script si rifiutano di lavorare su database con altri nomi.
