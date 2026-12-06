import { describe, expect, it } from 'vitest';
import { badgeCount, formatWhen, plural } from '@/lib/format.ts';

const TZ = 'Europe/Rome';
const now = new Date('2026-12-05T15:00:00Z'); // 16:00 a Roma

describe('formatWhen', () => {
  it('oggi: tempo relativo', () => {
    expect(formatWhen(new Date('2026-12-05T14:59:40Z'), now, TZ)).toBe('adesso');
    expect(formatWhen(new Date('2026-12-05T14:55:00Z'), now, TZ)).toBe('5 min fa');
    expect(formatWhen(new Date('2026-12-05T12:00:00Z'), now, TZ)).toBe('3 h fa');
  });
  it('ieri e gli altri giorni: con l’ora', () => {
    expect(formatWhen(new Date('2026-12-04T15:30:00Z'), now, TZ)).toBe('ieri alle 16:30');
    expect(formatWhen(new Date('2026-12-01T08:05:00Z'), now, TZ)).toBe('1 dic alle 09:05');
    expect(formatWhen(new Date('2025-06-01T08:05:00Z'), now, TZ)).toBe('1 giu 2025 alle 10:05');
  });
  it('il giorno segue il fuso dell’utente, non quello del server', () => {
    // 23:30 UTC del 4 dicembre sono le 00:30 del 5 a Roma: è oggi
    expect(formatWhen(new Date('2026-12-04T23:30:00Z'), now, TZ)).toBe('15 h fa');
  });
  it('una data nel futuro non diventa «fra»: si scrive per esteso', () => {
    expect(formatWhen(new Date('2026-12-05T17:00:00Z'), now, TZ)).toBe('5 dic alle 18:00');
  });
});

describe('plurali e badge', () => {
  it('plurali secondo il numero', () => {
    expect(plural(1, 'notizia', 'notizie')).toBe('1 notizia');
    expect(plural(0, 'notizia', 'notizie')).toBe('0 notizie');
    expect(plural(12000, 'notizia', 'notizie')).toBe('12.000 notizie');
  });
  it('oltre 99 si scrive 99+', () => {
    expect(badgeCount(99)).toBe('99');
    expect(badgeCount(100)).toBe('99+');
  });
});
