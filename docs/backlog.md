# Backlog

## Passi per l'utente
- [ ] Chiedere all'admin l'app `rob-edicola` su DigitalOcean App Platform collegata a questo repo, il database
      PostgreSQL gestito `rob-edicola` e il dominio `edicola.dev.omnidea.it` (VADEMECUM §2).
- [ ] Verificare il costo mensile sul listino DigitalOcean (stima circa 20 €/mese).
- [ ] Tenere l'export OPML di Feedly fuori dal repo: si importa dall'app quando c'è l'import (contiene token).

## Da fare in sviluppo (ordine in docs/analysis.md §7)
- [ ] 1. Scheletro Next.js, deploy di sviluppo, ambiente di test (§3.6), modalità demo (§3.7), le tre guide in
      italiano e inglese in `docs/guides/` (§7).
- [ ] 2. Accesso con passkey.
- [ ] 3. Cartelle e feed, import OPML.
- [ ] 4. Controllo dei feed in background.
- [ ] 5. Lettura: elenchi, viewer, letto/non letto, conteggi.
- [ ] 6. Articolo completo in modalità lettura.
- [ ] 7. Stella e pulizia giornaliera.
- [ ] 8. Notizie nascoste e regole (req. 13 di `docs/analysis.md`, da approvare).
- [ ] 9. PWA installabile e lettura offline.
- [ ] 10. Notifiche push e badge.
- [ ] 11. Export OPML.

## Analisi da approvare
- [ ] Requisito 13, notizie nascoste e regole (2026-12-06): requisito, oggetti, relazioni, flussi 12-16 e posizione
      nell'ordine di sviluppo in `docs/analysis.md`.

## Non fatto in cloud
- Verifica che i 18 feed pubblici dell'OPML rispondano (e quali restano solo `http`): dalla sessione cloud dell'analisi
  la rete verso quei siti era bloccata (2026-12-05). Si fa all'import o dal Mac.
