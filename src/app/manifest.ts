import type { MetadataRoute } from 'next';

// Web app sulla Home (ui.md §1): nome breve di al massimo 12 caratteri, finestra intera, icone a pieno quadrato.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'rob-edicola',
    short_name: 'Edicola',
    description: 'Il tuo lettore di feed RSS personale.',
    lang: 'it',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#f4f4f6',
    theme_color: '#1c1c1e',
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
