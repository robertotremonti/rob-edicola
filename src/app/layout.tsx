import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { cookies } from 'next/headers';
import type { ReactNode } from 'react';
import { Icon } from '@/components/icons/Icon.tsx';
import { NavOverlay } from '@/components/NavOverlay.tsx';
import { Sidebar } from '@/components/Sidebar.tsx';
import { TopBar } from '@/components/TopBar.tsx';
import { appInfo, supportLine } from '@/lib/app-info.ts';
import { MOTION_COOKIE, THEME_COOKIE, parseMotion, parseTheme } from '@/lib/preferences.ts';
import './styles/tokens.css';
import './styles/app.css';

// Font ospitati dal progetto, solo caratteri latini (VADEMECUM §8): mai da Google Fonts.
const arimo = localFont({
  src: [
    { path: './fonts/Arimo-Variable.latin.woff2', style: 'normal', weight: '400 700' },
    { path: './fonts/Arimo-Italic-Variable.latin.woff2', style: 'italic', weight: '400 700' },
  ],
  variable: '--font-arimo',
  display: 'swap',
});
const archivo = localFont({
  src: './fonts/Archivo-Condensed750.latin.woff2',
  weight: '750',
  variable: '--font-archivo',
  display: 'swap',
});

export const metadata: Metadata = {
  title: { default: 'rob-edicola', template: '%s · rob-edicola' },
  description: 'Il tuo lettore di feed RSS personale.',
  applicationName: 'rob-edicola',
  icons: {
    icon: [
      { url: '/icons/edicola-app-icon.svg', type: 'image/svg+xml' },
      { url: '/icons/edicola-app-icon-64.png', type: 'image/png', sizes: '64x64' },
    ],
    apple: [{ url: '/icons/apple-touch-icon.png', sizes: '180x180' }],
  },
  appleWebApp: { capable: true, title: 'Edicola', statusBarStyle: 'default' },
  other: { 'mobile-web-app-capable': 'yes' },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  // colore della barra in alto, uno per tema (ui.md §1)
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#1c1c1e' },
    { media: '(prefers-color-scheme: dark)', color: '#141416' },
  ],
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const jar = await cookies();
  const theme = parseTheme(jar.get(THEME_COOKIE)?.value);
  const motion = parseMotion(jar.get(MOTION_COOKIE)?.value);
  const info = appInfo();
  const footer = `v${info.version} · ${info.region} · Sviluppata da ${info.developer}`;
  const ownerName = process.env.OWNER_NAME?.trim() || 'Lettore';

  return (
    <html lang="it" data-theme={theme} data-motion={motion} className={`${arimo.variable} ${archivo.variable}`}>
      <body>
        <a className="skip-link" href="#contenuto">
          Vai al contenuto
        </a>
        <TopBar
          shortName={info.name}
          ownerName={ownerName}
          theme={theme}
          motion={motion}
          info={{
            name: info.name,
            version: info.version,
            region: info.region,
            developer: info.developer,
            build: info.commit ? `${info.commit}${info.builtAt ? ` · ${info.builtAt.slice(0, 10)}` : ''}` : 'locale',
            supportLine: supportLine(info),
          }}
        />
        <div className="shell">
          <Sidebar footer={footer} />
          <NavOverlay />
          <main id="contenuto" className="main" tabIndex={-1}>
            {info.demo && (
              <div className="page-banner" role="status">
                <Icon name="info" />
                <span>Modalità demo: feed e notizie sono inventati.</span>
              </div>
            )}
            <div className="main-inner">{children}</div>
          </main>
        </div>
      </body>
    </html>
  );
}
