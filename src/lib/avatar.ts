/**
 * Avatar con le iniziali su un colore scelto dal nome, sempre lo stesso per la stessa persona (ui.md §6). Colori
 * leggibili con il testo bianco (almeno 4,5:1) nei due temi.
 */
const COLORS = ['#2563b8', '#b4361c', '#1f7a52', '#7a3fb0', '#a3366e', '#36618a', '#8a5a00', '#4f4fb5'];

export function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return '?';
  const first = words[0][0] ?? '';
  const last = words.length > 1 ? (words[words.length - 1][0] ?? '') : '';
  return (first + last).toUpperCase();
}

export function avatarColor(name: string): string {
  let hash = 0;
  for (const ch of name.trim()) hash = (hash * 31 + ch.codePointAt(0)!) >>> 0;
  return COLORS[hash % COLORS.length];
}
