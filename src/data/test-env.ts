import type { SeedArticle, SeedData } from '../lib/seed.ts';

/**
 * Ambiente di test completo (VADEMECUM §3.6): dati inventati con i casi limite. Ogni caso è descritto nella tabella di
 * docs/test-environment.md, che va aggiornata insieme a questo file.
 */
function many(prefix: string, count: number, startMinutes: number, everyMinutes: number): SeedArticle[] {
  return Array.from({ length: count }, (_, i) => ({
    guid: `${prefix}-${i + 1}`,
    title: `Notizia di prova n. ${i + 1}`,
    summaryHtml: `<p>Riassunto della notizia di prova numero ${i + 1}.</p>`,
    minutesAgo: startMinutes + i * everyMinutes,
  }));
}

const LONG_TITLE =
  'Titolo lunghissimo per vedere come va a capo nell’elenco: ' +
  'parole parole parole '.repeat(12).trim() +
  ' fine.';

export const testEnvData: SeedData = {
  folders: [
    {
      name: 'Casi limite',
      feeds: [
        {
          title: 'Feed con 60 notizie (paginazione)',
          url: 'https://paginazione.example/feed.xml',
          articles: many('pag', 60, 5, 30),
        },
        {
          title: 'Feed con HTML insidioso',
          url: 'https://html.example/feed.xml',
          articles: [
            {
              guid: 'html-1',
              title: '<b>Titolo con tag</b> & entità &amp; accenti àèìòù',
              summaryHtml:
                '<script>alert("x")</script><p onclick="alert(1)">Testo <em>con</em> tag, &lt;entità&gt; e &#x1F4F0; emoji.</p><style>p{}</style>',
              minutesAgo: 15,
            },
            { guid: 'html-2', title: null, summaryHtml: '<p>Notizia senza titolo.</p>', minutesAgo: 40 },
            { guid: 'html-3', title: LONG_TITLE, summaryHtml: '', minutesAgo: 70 },
            { guid: 'html-4', title: 'Notizia senza data', summaryHtml: '<p>published_at vuoto: conta l’arrivo.</p>', minutesAgo: null },
            { guid: 'html-5', title: 'Notizia con data nel futuro', summaryHtml: '<p>Data sbagliata del feed.</p>', minutesAgo: -120 },
          ],
        },
        {
          title: 'Feed in errore',
          url: 'https://errore.example/feed.xml',
          status: 'error',
          consecutiveErrors: 3,
          lastError: 'HTTP 503 Service Unavailable',
          articles: [{ guid: 'err-1', title: 'Ultima notizia prima dell’errore', minutesAgo: 3 * 24 * 60 }],
        },
        {
          title: 'Feed sospeso',
          url: 'https://sospeso.example/feed.xml',
          status: 'suspended',
          consecutiveErrors: 20,
          lastError: 'Troppi errori consecutivi',
          articles: [],
        },
        {
          title: 'Feed con token nell’indirizzo',
          url: 'https://privato.example/rss?token=SOLO-PROVA-NON-UN-SEGRETO',
          notify: true,
          articles: [{ guid: 'tok-1', title: 'Notizia da un feed con token', minutesAgo: 8 }],
        },
        {
          title: 'Stesso guid di un altro feed',
          url: 'https://doppio.example/feed.xml',
          articles: [{ guid: 'pag-1', title: 'Guid ripetuto in un altro feed (ammesso)', minutesAgo: 9 }],
        },
      ],
    },
    { name: 'Cartella vuota', feeds: [] },
    {
      name: 'Tutto letto',
      feeds: [
        {
          title: 'Feed tutto letto',
          url: 'https://letto.example/feed.xml',
          articles: [
            { guid: 'let-1', title: 'Già letta', minutesAgo: 60, read: true },
            { guid: 'let-2', title: 'Già letta, con stella', minutesAgo: 120, read: true, starred: true },
          ],
        },
      ],
    },
    {
      name: 'Àccènti e un nome di cartella molto lungo che deve andare a capo o essere tagliato',
      feeds: [{ title: 'Feed «virgolette» e accenti', url: 'https://accenti.example/feed.xml', articles: many('acc', 3, 200, 60) }],
    },
  ],
  looseFeeds: [
    { title: 'Feed fuori cartella', url: 'https://fuori.example/feed.xml', articles: many('fuori', 2, 30, 45) },
  ],
  orphanStarred: [
    {
      sourceName: 'Feed cancellato',
      guid: 'orfana-1',
      title: 'Notizia con stella di un feed cancellato',
      minutesAgo: 40 * 24 * 60,
      read: true,
    },
  ],
};
