/**
 * Preferenze dell'interfaccia (ui.md §2 e §8): tema e «Riduci le animazioni». Si applicano prima che la pagina si
 * disegni, perché il server le legge dai cookie e le scrive come attributi di <html>. Con l'accesso (passo 2) si
 * salveranno anche nell'account; per ora restano nel browser.
 */
export type Theme = 'light' | 'dark' | 'auto';
export type Motion = 'system' | 'reduce' | 'full';

export const THEME_COOKIE = 'edicola-theme';
export const MOTION_COOKIE = 'edicola-motion';

export function parseTheme(value: string | undefined): Theme {
  return value === 'light' || value === 'dark' ? value : 'auto';
}

export function parseMotion(value: string | undefined): Motion {
  return value === 'reduce' || value === 'full' ? value : 'system';
}
