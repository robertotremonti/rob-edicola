# rob-edicola: administrator guide

The app runs on **DigitalOcean App Platform** (Frankfurt region) with a **managed PostgreSQL** database. Everything is
configured on DigitalOcean; code comes only from the GitHub repo `robertotremonti/rob-edicola`, branch `main`.

## Installation (once, admin)

Same name everywhere (VADEMECUM §1): app, cluster, database and user are all called `rob-edicola`.

1. **PostgreSQL cluster** `rob-edicola` in the `fra1` region (for example `db-s-1vcpu-1gb`, PostgreSQL 16 or later).
2. **Database and user**: App Platform does not create them in an existing cluster (VADEMECUM §2):

   ```sh
   doctl databases db create <cluster-id> rob-edicola
   doctl databases user create <cluster-id> rob-edicola
   ```

3. **Schema ownership** (PostgreSQL 15 and later), as the `doadmin` user:

   ```sql
   ALTER DATABASE "rob-edicola" OWNER TO "rob-edicola";
   \c "rob-edicola"
   ALTER SCHEMA public OWNER TO "rob-edicola";
   ```

4. **App**: `doctl apps create --spec .do/app.yaml` from the repo folder. The spec links the repo (deploy on every push
   to `main`), the migrations job, the database and the domain `edicola.dev.omnidea.it` (zone `dev.omnidea.it`, already
   on DigitalOcean).
5. **Secret** `APP_ENCRYPTION_KEY` (32 bytes in base64), set encrypted in the app panel (Settings → web → Environment
   Variables, *Encrypt*). Generate it without showing it: `openssl rand -base64 32 | tr -d '\n' | pbcopy`.
   **Keep it** (for example in the password manager): without it, the stored feed URLs can no longer be read.
6. First deploy: from the panel or with a push to `main`. The `migrate` job creates the tables, then the web service
   starts.

## Configuration

| Variable | Where | Purpose |
|:--|:--|:--|
| `DATABASE_URL` | spec, `${db.DATABASE_URL}` | database connection |
| `DATABASE_CA_CERT` | spec, `${db.CA_CERT}` | certificate for the verified encrypted connection |
| `APP_ENCRYPTION_KEY` | panel, encrypted | encryption of feed URLs |
| `APP_REGION` | spec | region shown in the app ("EU · Francoforte") |
| `APP_TIMEZONE` | spec | time zone for dates (`Europe/Rome`) |
| `COMMIT_HASH` | spec, `${_self.COMMIT_HASH}` | build shown in *Informazioni* |
| `DEMO_MODE` | spec | `1` only for a demo installation |
| `OWNER_NAME` | optional | name shown in the profile menu (default "Lettore") |

**Changing the spec**: start from the live one (`doctl apps spec get <app-id> > live.yaml`), not from the one in the
repo, which does not contain the encrypted secrets; edit it and apply it with `doctl apps update <app-id> --spec
live.yaml`. Then copy the same change (without secrets) into `.do/app.yaml`.

## Accounts and permissions

- A single user. Until step 2 of the backlog (passkey sign-in) the app does not ask for sign-in: meanwhile it holds
  only made-up data, never the real feeds.
- On DigitalOcean: the admin manages the app and the database; the database accepts connections only from the app
  (*trusted sources*).

## Backups

- The managed database has automatic daily backups and point-in-time restore for the last 7 days (database panel →
  Backups): a restore creates a new cluster.
- Before a migration that removes data, take an extra backup: `pg_dump` from the Mac with the IP temporarily among the
  *trusted sources* (VADEMECUM §2), or a fork of the cluster.
- The `APP_ENCRYPTION_KEY` key is part of the backup: without the key, the feed URLs in the backup are useless.

## Updates

- Every push to `main` builds and deploys: first the `migrate` job applies the new migrations, then the new web service
  replaces the old one once the health check answers. If the migrations or the check fail, the previous version stays.
- The app version is in *Informazioni* (profile menu) and at the bottom of the side menu.

## Monitoring

- **Health**: `https://edicola.dev.omnidea.it/api/health` tells whether the app is alive: it always answers `200` with
  version, region, commit and the database state (`"database": "ok"` or `"unreachable"`, `"status": "ok"` or
  `"degraded"`). App Platform checks it every 30 seconds; with the database under maintenance the app is not restarted
  over and over.
- **Alerts**: failed deploy and unconfigured domain (spec, `alerts`), by email to the DigitalOcean account.
- **Logs**: `doctl apps logs <app-id> web --type run` (service) and `doctl apps logs <app-id> migrate --type run` (job).

## Troubleshooting

| Symptom | Likely cause | What to do |
|:--|:--|:--|
| deploy failed, "database user not found" | user not created in the cluster | installation step 2 |
| the `migrate` job fails with "permission denied for schema public" | schema ownership | installation step 3 |
| the `migrate` job says a migration "has changed" | a file in `migrations/` already applied was edited | restore the file and add a new migration |
| `/api/health` says `"database": "unreachable"` | database unreachable | cluster status, *trusted sources*, service logs |
| the side menu says "Non riesco a leggere i feed" | as above | as above |
| error on feed URLs | `APP_ENCRYPTION_KEY` missing or different | put back the stored key |

## Demo and test environment

- **Demo** (VADEMECUM §3.7): an installation with `DEMO_MODE=1` and a database whose name ends with `-demo` or `_demo`,
  reloaded with `npm run db:demo` (docs/demo.md). Where to host it on DigitalOcean is still to be decided (backlog).
- **Test environment** (VADEMECUM §3.6): a `…_testenv` database reloaded with `npm run db:test-env`
  (docs/test-environment.md). The scripts refuse to work on databases with other names.
