/**
 * Date, ore e numeri con Intl nella lingua dell'interfaccia (ui.md §7), nel fuso dell'utente (APP_TIMEZONE, di base
 * Europe/Rome: il server di App Platform gira in UTC).
 */
const LOCALE = 'it-IT';

export function timeZone(): string {
  return process.env.APP_TIMEZONE || 'Europe/Rome';
}

function dayKey(date: Date, tz: string): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(date);
}

/** «adesso», «5 min fa», «3 ore fa» oggi; «ieri alle 16:30»; «3 dic alle 16:30»; con l'anno se non è quello in corso. */
export function formatWhen(date: Date, now: Date = new Date(), tz: string = timeZone()): string {
  const time = new Intl.DateTimeFormat(LOCALE, { timeZone: tz, hour: '2-digit', minute: '2-digit' }).format(date);
  const diffMin = Math.round((now.getTime() - date.getTime()) / 60_000);
  const today = dayKey(now, tz);
  const yesterday = dayKey(new Date(now.getTime() - 86_400_000), tz);
  const key = dayKey(date, tz);

  if (key === today && diffMin >= 0) {
    if (diffMin < 1) return 'adesso';
    const rtf = new Intl.RelativeTimeFormat(LOCALE, { numeric: 'auto', style: 'short' });
    return diffMin < 60 ? rtf.format(-diffMin, 'minute') : rtf.format(-Math.floor(diffMin / 60), 'hour');
  }
  if (key === yesterday) return `ieri alle ${time}`;
  const sameYear = key.slice(0, 4) === today.slice(0, 4);
  const day = new Intl.DateTimeFormat(LOCALE, {
    timeZone: tz,
    day: 'numeric',
    month: 'short',
    ...(sameYear ? {} : { year: 'numeric' }),
  }).format(date);
  return `${day} alle ${time}`;
}

/** Data completa, per gli screen reader e i dettagli. */
export function formatFull(date: Date, tz: string = timeZone()): string {
  return new Intl.DateTimeFormat(LOCALE, { timeZone: tz, dateStyle: 'full', timeStyle: 'short' }).format(date);
}

export function formatNumber(n: number): string {
  return new Intl.NumberFormat(LOCALE).format(n);
}

/** «1 notizia», «2 notizie»: i plurali seguono il numero. */
export function plural(n: number, one: string, many: string): string {
  return `${formatNumber(n)} ${new Intl.PluralRules(LOCALE).select(n) === 'one' ? one : many}`;
}

/** Contatore dei badge: oltre 99 si scrive «99+» (ui.md §2). */
export function badgeCount(n: number): string {
  return n > 99 ? '99+' : formatNumber(n);
}
