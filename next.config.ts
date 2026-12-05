import type { NextConfig } from 'next';

// Intestazioni di cache per tipo di file (ui.md §1, «cache e versioni nuove»): le pagine HTML non si salvano mai,
// i file con l'hash nel nome (/_next/static, anche i font) restano quelli di Next (immutable), manifest e icone si
// ricontrollano a ogni uso. Le pagine sono dinamiche e Next le manda con no-store (verificato nei test e2e).
const nextConfig: NextConfig = {
  poweredByHeader: false,
  // data della build, mostrata nella modale Informazioni (ui.md §1)
  env: { BUILD_TIME: new Date().toISOString() },
  async headers() {
    const security = [
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Referrer-Policy', value: 'no-referrer' },
      { key: 'X-Frame-Options', value: 'DENY' },
      { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
      { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
    ];
    return [
      { source: '/:path*', headers: security },
      {
        source: '/:file(manifest.webmanifest|favicon.svg|favicon.png|apple-touch-icon.png|icon-192.png|icon-512.png|icon-maskable-512.png)',
        headers: [{ key: 'Cache-Control', value: 'no-cache' }],
      },
    ];
  },
};

export default nextConfig;
