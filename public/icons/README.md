# Icone di Edicola

Generate con lo script del vademecum (`omnidea/omnidea-development-vademecum`), dalla voce `edicola` di `brand/apps.json`:

    node scripts/make-icons.mjs edicola <cartella>            # edicola-app-icon.svg e le misure in PNG
    node scripts/make-icons.mjs edicola <cartella> --webapp   # icone della web app sulla Home

Non si ridisegnano a mano: per cambiarle si modifica `brand/apps.json` nel vademecum e si rigenerano.

- `edicola-app-icon.svg`, `edicola-app-icon-64.png`: icona dell'app (favicon, barra in alto).
- `apple-touch-icon.png` (180), `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `edicola-webapp-icon.svg`: web app
  installata sulla Home di iPhone e Mac (manifest).

Licenza: il glifo `newspaper` è di **Font Awesome Pro 7.3.0**, licenza commerciale di Omnidea. Qui ci sono solo le icone
generate che l'app usa, mai il set intero (VADEMECUM §8).
