# rob-edicola: developer guide

Italian version: [developer.it.md](developer.it.md). Both versions say the same thing and are updated together.

## Architecture

- **Next.js 16** (App Router, TypeScript) for the web app and the APIs, **PostgreSQL** for data, on **DigitalOcean App
  Platform** with the managed database (VADEMECUM §2). A single web service; the background work (feed checks) comes
  with step 4 of the backlog.
- Pages are rendered on the server and read the database directly (`src/lib/reader.ts`); stateful components (menus,
  modals, preferences) are client components in `src/components/`.
- Folders:

  | Folder | Contents |
  |:--|:--|
  | `src/app/` | pages, layout, API (`api/health`), manifest, fonts (`fonts/`), styles (`styles/tokens.css`, `styles/app.css`) |
  | `src/components/` | UI components; `icons/` with only the Font Awesome icons in use |
  | `src/lib/` | database, encryption, migrations, queries, formats, preferences |
  | `src/data/` | made-up data for the demo and the test environment |
  | `migrations/` | versioned SQL migrations (`NNNN_description.sql`) |
  | `scripts/` | migrations, test environment, demo, icon copy |
  | `tests/` | unit, integration (real database) and end-to-end (Playwright) tests |
  | `.do/app.yaml` | App Platform spec, without secrets |

- The scripts in `scripts/` are TypeScript run directly by Node (≥ 22.18, *type stripping*): no compilation and the
  same code as `src/lib/`. That is why internal imports carry the `.ts` extension.

## Local setup (Mac)

1. Node 22, from 22.18 (`node -v`; `package.json` asks for `^22.18.0`).
2. PostgreSQL 16 or later, for example with [Postgres.app](https://postgresapp.com) or `brew install postgresql@16`
   (`brew services start postgresql@16`).
3. The databases, one per purpose (the scripts that delete data check the name suffix):

   ```sh
   createdb rob_edicola_dev       # development
   createdb rob_edicola_test      # automated tests, emptied on every run
   createdb rob_edicola_testenv   # full test environment (docs/test-environment.md)
   createdb rob_edicola_demo      # demo mode (docs/demo.md)
   ```

4. `cp .env.example .env` and fill in the values. Generate the encryption key without showing it (VADEMECUM §9.2):
   `openssl rand -base64 32 | tr -d '\n' | pbcopy`, then paste it into `APP_ENCRYPTION_KEY`.
5. `npm install`, `npm run db:migrate`, `npm run dev` and open <http://localhost:3000>.

## Commands

| What | Command |
|:--|:--|
| install | `npm install` |
| run in development | `npm run dev` |
| production build / start | `npm run build` / `npm start` |
| lint / types | `npm run lint` / `npm run typecheck` |
| unit and integration tests | `npm test` |
| a single test | `npx vitest run tests/unit/selection.test.ts` (or `-t "test name"`) |
| end-to-end tests | `npm run test:e2e` (one file: `npx playwright test tests/e2e/shell.spec.ts`) |
| migrations / status | `npm run db:migrate` / `npm run db:status` |
| test environment | `DATABASE_URL=postgres://localhost:5432/rob_edicola_testenv npm run db:test-env` |
| demo | `DATABASE_URL=postgres://localhost:5432/rob_edicola_demo npm run db:demo` |
| icons | `npm run icons:copy` (reads the vademecum) |

## Tests

- **Unit** (`tests/unit/`): pure functions (selection and pages, formats, text, encryption, database configuration).
- **Integration** (`tests/integration/`): migrations, demo and test environment data, list queries, on a real
  PostgreSQL database given by `TEST_DATABASE_URL` (it must end with `_test`: it gets emptied). Without the variable
  these tests are skipped, and say so.
- **End-to-end** (`tests/e2e/`, Playwright): starts the app on the `rob_edicola_testenv` database (`E2E_DATABASE_URL`)
  with the test environment data and checks the shell, light and dark themes, profile menu, preferences, info,
  guide, pagination, 404, cache headers, a 390 px phone with no horizontal scrolling. The script reloads the data first.

## Migrations

- A new file in `migrations/` with the next number (`0002_description.sql`). Each file is applied once, in its own
  transaction; the checksum prevents changing a file already applied: to fix something, add another file.
- Forward only: no "down" migrations. Before a change that removes data, take a backup (admin guide).
- In production the `migrate` job (PRE_DEPLOY) of the spec applies them before every deploy: if it fails, the deploy
  stops and the previous version stays. An advisory lock prevents two runs at once.
- Every change to the structure also updates `docs/analysis.md` §6.

## Sensitive data

- Feed URLs may contain personal tokens: they are stored only encrypted (AES-256-GCM, `feed_url_enc`) with an HMAC
  fingerprint for duplicates (`feed_url_hash`), from keys derived from `APP_ENCRYPTION_KEY` (`src/lib/crypto.ts`).
  Never in logs, tests or screenshots.
- If the key changes, the stored URLs can no longer be read: rotation will need a script that decrypts with the old
  key and encrypts with the new one (to be written when needed).

## User interface

- Rules in the vademecum's `ui.md`; visual reference <https://apps.omnidea.it/ui/>.
- Tokens in `src/app/styles/tokens.css`, written once with `light-dark()`: the theme is chosen by `color-scheme` from
  `data-theme` on `<html>`, which the server sets from the cookie before the page is painted (no flashes).
  "Reduce motion" sets the motion tokens to zero.
- Brand color (proposal, to be confirmed): rust `#C2410C` in the light theme (white text 5.2:1, line on the bar 3.3:1),
  `#F0743A` in the dark theme with dark text on top (6.1:1; as a link on `#1F2023` 5.6:1).
- Fonts Arimo (text) and Archivo condensed to 72%, weight 750 (titles and numbers), self-hosted as Latin-only WOFF2,
  generated from the vademecum fonts with `pyftsubset` (Archivo first reduced to the `wdth=72 wght=750` instance with
  `fonttools varLib.instancer`). OFL licenses next to the files.
- Icons: only those in use, copied from the vademecum with `npm run icons:copy` into
  `src/components/icons/icons.generated.ts` (Omnidea commercial license: never the full set in the repo). To add one,
  add its name in `scripts/copy-icons.mjs` and run it again.
- App icons in `public/`, generated with the vademecum's `node scripts/make-icons.mjs edicola <folder>` (also
  `--webapp`), after adding the `edicola` entry to `brand/apps.json` (to be done in the vademecum repo once the color is
  confirmed).

## Deploy

- Only by pushing to `main`: App Platform builds and deploys on its own (VADEMECUM §2). Never manual deploys.
- Every deploy restarts the process: background work (from step 4) will use atomic claims and a heartbeat in the database.
- Version in `package.json` (VADEMECUM §3.4): fixes bump the third number, new features the second.

## Conventions

- Code, table and column names in English; documentation and UI text in Italian; commits in English.
- Guides (`docs/guides/`) are updated in the same commit as the change, in Italian and English.
