import type { SeedArticle, SeedData, SeedFeed } from '../lib/seed.ts';

/**
 * Dati della modalità demo (VADEMECUM §3.7): inventati ma plausibili, come li vedrebbe chi usa l'app dopo qualche
 * settimana. Testate e siti sono di fantasia, su domini `.example`. Cosa mostrare e in che ordine: docs/demo.md.
 */
type Item = [title: string, summary: string, minutesAgo: number, flags?: 'read' | 'star' | 'read+star'];

function feed(title: string, slug: string, items: Item[], extra: Partial<SeedFeed> = {}): SeedFeed {
  const site = `https://${slug}.example`;
  return {
    title,
    url: `${site}/feed.xml`,
    siteUrl: site,
    ...extra,
    articles: items.map(([t, summary, minutesAgo, flags], i): SeedArticle => ({
      guid: `${slug}-${i + 1}`,
      title: t,
      summaryHtml: `<p>${summary}</p>`,
      url: `${site}/articoli/${i + 1}`,
      minutesAgo,
      read: flags === 'read' || flags === 'read+star',
      starred: flags === 'star' || flags === 'read+star',
    })),
  };
}

const H = 60;
const D = 24 * H;

export const demoData: SeedData = {
  folders: [
    {
      name: 'Notizie',
      feeds: [
        feed(
          'Gazzetta del Borgo',
          'gazzettadelborgo',
          [
            ['Il consiglio comunale approva il nuovo piano per le piste ciclabili', 'Dodici chilometri di percorsi protetti entro il 2028, con i primi cantieri in primavera lungo il fiume.', 12],
            ['Mercato coperto, riapre il padiglione restaurato', 'Dopo due anni di lavori tornano i banchi del pesce e dei formaggi, con orari prolungati il sabato.', 47],
            ['Scuole, iscrizioni aperte fino al 31 gennaio', 'Le domande si presentano online; per chi non ha il computer c’è lo sportello in municipio.', 3 * H],
            ['Teatro Sociale, la stagione si apre con una prima nazionale', 'In cartellone dodici spettacoli, tre dedicati alle famiglie e un ciclo di letture in biblioteca.', 6 * H, 'read'],
            ['Ponte sul Rio Verde, chiusura notturna per tre settimane', 'I lavori di manutenzione si svolgeranno dalle 22 alle 6; deviazione segnalata dalla provinciale.', D + 2 * H, 'read'],
            ['Festa della castagna: numeri da record per la quarantesima edizione', 'Oltre ventimila visitatori in due giorni e duecento volontari tra stand e laboratori.', 2 * D, 'read+star'],
          ],
          { notify: true },
        ),
        feed('Cronache di Valdora', 'cronachedivaldora', [
          ['Treni regionali, da lunedì due corse in più verso il capoluogo', 'Le nuove partenze alle 6:40 e alle 18:15 rispondono alle richieste dei pendolari.', 25],
          ['Nevicate attese in quota nel fine settimana', 'Allerta gialla sopra i 1.200 metri; spazzaneve già pronti sui passi.', 2 * H],
          ['Il rifugio Larici cerca un nuovo gestore', 'Bando aperto fino a fine mese: la gestione partirà dalla stagione estiva.', 9 * H],
          ['Biblioteca civica: prestiti digitali raddoppiati in un anno', 'Ebook e audiolibri piacciono soprattutto ai lettori tra i 30 e i 50 anni.', D + 5 * H, 'read'],
        ]),
        feed('Notizie dal Nord-Est', 'notizienordest', [
          ['Export delle aziende del distretto in crescita del 4%', 'Bene meccanica e arredo; più prudenti le previsioni per il primo trimestre.', 38],
          ['Porto turistico, approvato il progetto di ampliamento', 'Centoventi nuovi posti barca e una passeggiata pubblica sul molo.', 4 * H],
          ['Vendemmia 2026, qualità alta e quantità nella media', 'I produttori parlano di un’annata equilibrata dopo un’estate senza eccessi.', 3 * D, 'read+star'],
        ]),
      ],
    },
    {
      name: 'Tecnologia',
      feeds: [
        feed('Il Faro Tecnologico', 'farotecnologico', [
          ['Passkey: come funzionano e perché sostituiranno le password', 'Una chiave per dispositivo, protetta da Face ID o Touch ID: niente da ricordare e niente da rubare.', 55, 'star'],
          ['Le web app sulla schermata Home ora ricevono le notifiche', 'Su iPhone e Mac una web app installata può mostrare notifiche e il badge dei non letti.', 5 * H],
          ['Cinque consigli per leggere meno e meglio', 'Cartelle, filtri e una regola semplice: si legge al mattino, si archivia la sera.', 2 * D, 'read'],
        ]),
        feed('Appunti di Sviluppo Web', 'appuntiweb', [
          ['PostgreSQL 18: le novità che contano davvero', 'I/O asincrono, statistiche migliori dopo gli aggiornamenti e indici più rapidi da creare.', 90],
          ['Temi chiaro e scuro con una sola variabile CSS', 'Con light-dark() i colori si scrivono una volta e il browser sceglie quello giusto.', D + 3 * H, 'star'],
        ]),
      ],
    },
    {
      name: 'Tempo libero',
      feeds: [
        feed('Il Mestolo d’Oro', 'mestolodoro', [
          ['Risotto alla zucca e rosmarino, la ricetta della domenica', 'Trenta minuti, una zucca mantovana e un buon brodo vegetale fatto in casa.', 7 * H, 'star'],
          ['Pane in cassetta senza impastatrice', 'Lievitazione lenta in frigorifero e una crosta sottile e dorata.', 2 * D + 4 * H],
        ]),
        feed('Diario del Ciclista', 'diariociclista', [
          ['Anello dei tre laghi: 64 km tra colline e vigneti', 'Percorso adatto a tutti con due salite brevi; partenza consigliata dalla stazione.', 15 * H],
          ['Manutenzione invernale: la lista di controllo', 'Catena, freni e pressione delle gomme prima dei mesi freddi.', 4 * D, 'read'],
        ]),
      ],
    },
  ],
  looseFeeds: [
    feed('Il Meteo di Marta', 'meteomarta', [
      ['Settimana di sole, poi arriva il freddo', 'Massime fino a 14 gradi fino a giovedì; dal weekend calo deciso delle temperature.', 20],
    ]),
  ],
  orphanStarred: [
    {
      sourceName: 'Rivista Vela',
      guid: 'rivistavela-1',
      title: 'Navigare d’inverno: attrezzatura e rotte sicure',
      summaryHtml: '<p>Il feed non c’è più, ma la notizia con la stella resta.</p>',
      url: 'https://rivistavela.example/articoli/1',
      minutesAgo: 20 * D,
      read: true,
    },
  ],
};
