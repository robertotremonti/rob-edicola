'use client';

import { useState, useSyncExternalStore, type RefObject } from 'react';
import { MOTION_COOKIE, THEME_COOKIE, type Motion, type Theme } from '@/lib/preferences.ts';
import { Icon } from './icons/Icon.tsx';
import { Modal } from './Modal.tsx';

const YEAR = 60 * 60 * 24 * 365;
const REDUCED = '(prefers-reduced-motion: reduce)';

function subscribeReducedMotion(onChange: () => void) {
  const mq = matchMedia(REDUCED);
  mq.addEventListener('change', onChange);
  return () => mq.removeEventListener('change', onChange);
}

function writeCookie(name: string, value: string) {
  const secure = location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${name}=${value}; Path=/; Max-Age=${YEAR}; SameSite=Lax${secure}`;
}

function applyTheme(theme: Theme) {
  const html = document.documentElement;
  const reduced =
    html.dataset.motion === 'reduce' ||
    (html.dataset.motion === 'system' && matchMedia(REDUCED).matches);
  const change = () => {
    html.dataset.theme = theme;
  };
  // cambio di tema in dissolvenza con le View Transitions, dove ci sono (ui.md §8)
  const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
  if (!reduced && doc.startViewTransition) doc.startViewTransition(change);
  else change();
}

const THEMES: { value: Theme; label: string; icon: 'sun' | 'moon' | 'auto' }[] = [
  { value: 'light', label: 'Chiaro', icon: 'sun' },
  { value: 'dark', label: 'Scuro', icon: 'moon' },
  { value: 'auto', label: 'Automatico', icon: 'auto' },
];

/** Preferenze personali (ui.md §2, §8): tema e «Riduci le animazioni», applicate subito, senza salvare. */
export function PreferencesDialog({
  open,
  onClose,
  initialTheme,
  initialMotion,
  returnFocus,
}: {
  returnFocus: RefObject<HTMLElement | null>;
  open: boolean;
  onClose: () => void;
  initialTheme: Theme;
  initialMotion: Motion;
}) {
  const [theme, setTheme] = useState<Theme>(initialTheme);
  const [motion, setMotion] = useState<Motion>(initialMotion);
  const systemReduced = useSyncExternalStore(subscribeReducedMotion, () => matchMedia(REDUCED).matches, () => false);

  const reduced = motion === 'reduce' || (motion === 'system' && systemReduced);

  function chooseTheme(value: Theme) {
    setTheme(value);
    writeCookie(THEME_COOKIE, value);
    applyTheme(value);
  }

  function toggleMotion() {
    const next: Motion = reduced ? 'full' : 'reduce';
    setMotion(next);
    writeCookie(MOTION_COOKIE, next);
    document.documentElement.dataset.motion = next;
  }

  function onThemeKey(e: React.KeyboardEvent, index: number) {
    const delta = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!delta) return;
    e.preventDefault();
    const next = THEMES[(index + delta + THEMES.length) % THEMES.length];
    chooseTheme(next.value);
    document.getElementById(`theme-${next.value}`)?.focus();
  }

  return (
    <Modal open={open} onClose={onClose} title="Impostazioni" labelledBy="preferences-title" returnFocus={returnFocus}>
      <div className="setting-row is-stacked">
        <div>
          <div className="setting-label" id="theme-label">
            Tema
          </div>
          <div className="setting-help">Automatico segue il tema chiaro o scuro del sistema.</div>
        </div>
        <div className="segmented" role="radiogroup" aria-labelledby="theme-label">
          {THEMES.map((t, i) => (
            <button
              key={t.value}
              id={`theme-${t.value}`}
              type="button"
              role="radio"
              className="segment"
              aria-checked={theme === t.value}
              tabIndex={theme === t.value ? 0 : -1}
              onClick={() => chooseTheme(t.value)}
              onKeyDown={(e) => onThemeKey(e, i)}
            >
              <Icon name={t.icon} />
              {t.label}
            </button>
          ))}
        </div>
      </div>
      <div className="setting-row">
        <div>
          <div className="setting-label" id="motion-label">
            Riduci le animazioni
          </div>
          <div className="setting-help">
            Toglie movimenti e dissolvenze; le attese restano visibili.
            {motion === 'system' ? ' Ora segue il sistema.' : ''}
          </div>
        </div>
        <button type="button" role="switch" className="switch" aria-checked={reduced} aria-labelledby="motion-label" onClick={toggleMotion}>
          <span className="switch-track">
            <span className="switch-thumb" />
          </span>
          <span aria-hidden="true">{reduced ? 'Acceso' : 'Spento'}</span>
        </button>
      </div>
    </Modal>
  );
}
