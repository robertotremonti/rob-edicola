// Copia nel progetto solo le icone Font Awesome Pro usate dall'interfaccia (VADEMECUM §8: mai il set intero nel repo).
// Legge gli SVG dal clone del vademecum e scrive src/components/icons/icons.generated.ts.
//
//   node scripts/copy-icons.mjs [cartella del vademecum]
//
// Cartella predefinita: VADEMECUM_DIR, poi ~/Development/Omnidea/Development Vademecum, poi ../omnidea-development-vademecum.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';

// nome nel codice → [stile, glifo]
export const ICONS = {
  menu: ['regular', 'bars'],
  newspaper: ['regular', 'newspaper'],
  star: ['regular', 'star'],
  starSolid: ['solid', 'star'],
  folder: ['regular', 'folder'],
  rss: ['regular', 'rss'],
  info: ['regular', 'circle-info'],
  guide: ['regular', 'book-open'],
  settings: ['regular', 'gear'],
  sun: ['regular', 'sun'],
  moon: ['regular', 'moon'],
  auto: ['regular', 'circle-half-stroke'],
  close: ['regular', 'xmark'],
  copy: ['regular', 'copy'],
  check: ['solid', 'check'],
  external: ['regular', 'arrow-up-right-from-square'],
  warning: ['regular', 'triangle-exclamation'],
  error: ['regular', 'circle-exclamation'],
  home: ['regular', 'house'],
  emptyNothing: ['duotone', 'newspaper'],
  emptyNoResults: ['duotone', 'file-magnifying-glass'],
  emptyDone: ['duotone', 'circle-check'],
};

const candidates = [
  process.argv[2],
  process.env.VADEMECUM_DIR,
  join(homedir(), 'Development/Omnidea/Development Vademecum'),
  resolve('../omnidea-development-vademecum'),
].filter(Boolean);
const root = candidates.find((dir) => existsSync(join(dir, 'fontawesome')));
if (!root) {
  console.error(`Vademecum non trovato (provati: ${candidates.join(', ')}). Indica la cartella come argomento.`);
  process.exit(1);
}
const base = join(root, 'fontawesome/pro-7.3.0/svgs');

const out = {};
for (const [name, [style, glyph]] of Object.entries(ICONS)) {
  const src = readFileSync(join(base, style, `${glyph}.svg`), 'utf8');
  const viewBox = src.match(/viewBox="([^"]+)"/)[1];
  const paths = [...src.matchAll(/<path([^>]*?)\sd="([^"]+)"/g)].map(([, attrs, d]) => ({
    d,
    secondary: /opacity=/.test(attrs),
  }));
  out[name] = { viewBox, paths, source: `${style}/${glyph}` };
}

const header = `// File generato da scripts/copy-icons.mjs: non modificarlo a mano.
// Icone Font Awesome Pro 7.3.0, licenza commerciale di Omnidea (https://fontawesome.com/license): si usano solo
// nell'interfaccia di questa app, mai ridistribuite come set (VADEMECUM §8).
`;
writeFileSync(
  'src/components/icons/icons.generated.ts',
  `${header}\nexport const ICONS = ${JSON.stringify(out, null, 2)} as const;\n\nexport type IconName = keyof typeof ICONS;\n`,
);
console.log(`Copiate ${Object.keys(out).length} icone da ${base}`);
