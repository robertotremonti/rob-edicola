# rob-edicola

Lettore di feed RSS personale: server che raccoglie le notizie e webapp per iPhone e Mac.

- Analisi e ordine di sviluppo: [`docs/analysis.md`](docs/analysis.md) · backlog: [`docs/backlog.md`](docs/backlog.md)
- Guide in italiano e inglese: [`docs/guides/`](docs/guides/) (sviluppatore, amministratore, utilizzatore)
- Ambiente di test: [`docs/test-environment.md`](docs/test-environment.md) · demo: [`docs/demo.md`](docs/demo.md)

Avvio rapido in locale (dettagli nella guida per lo sviluppatore):

```sh
cp .env.example .env   # poi completa i valori
npm install
npm run db:migrate
npm run dev
```
