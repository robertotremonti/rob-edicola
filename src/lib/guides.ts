import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { Marked } from 'marked';

/**
 * Le guide dell'app si leggono da docs/guides/ (VADEMECUM §7): una sola fonte, nessuna seconda copia. L'interfaccia
 * è in italiano, quindi si mostrano le versioni italiane; la guida per lo sviluppatore resta nel repo.
 */
export const GUIDES = {
  utente: { file: 'user.it.md', label: 'Guida per chi usa l’app' },
  amministrazione: { file: 'admin.it.md', label: 'Guida per l’amministratore' },
} as const;
export type GuideKey = keyof typeof GUIDES;

export function isGuideKey(value: string): value is GuideKey {
  return Object.hasOwn(GUIDES, value);
}

// le guide sono nostre, ma l'HTML scritto dentro il Markdown si mostra come testo, mai come HTML
const escapeHtml = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const markdown = new Marked({ gfm: true, renderer: { html: ({ text }) => escapeHtml(text) } });

export async function renderGuide(key: GuideKey): Promise<{ html: string; title: string }> {
  const source = await readFile(join(process.cwd(), 'docs/guides', GUIDES[key].file), 'utf8');
  const title = /^#\s+(.+)$/m.exec(source)?.[1]?.trim() ?? GUIDES[key].label;
  return { html: await markdown.parse(source), title };
}
