# Icone

Icone **Font Awesome Pro 7.3.0**, licenza commerciale di Omnidea (<https://fontawesome.com/license>), dal repo del
vademecum (`fontawesome/pro-7.3.0/`, VADEMECUM §8).

Qui ci sono **solo le icone usate**, in `icons.generated.ts`, generato da `npm run icons:copy`
(`scripts/copy-icons.mjs`): non va modificato a mano. Mai il set intero in questo repo, in un bundle pubblicato o
dietro un endpoint pubblico.

Per aggiungere un'icona: il glifo si cerca nel vademecum con `node scripts/find-icon.mjs <parola>`, si aggiunge in
`ICONS` di `scripts/copy-icons.mjs` e si rilancia `npm run icons:copy`.
