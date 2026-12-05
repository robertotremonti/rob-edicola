'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import type { Motion, Theme } from '@/lib/preferences.ts';
import { Avatar } from './Avatar.tsx';
import { Icon } from './icons/Icon.tsx';
import { InfoDialog, type InfoProps } from './InfoDialog.tsx';
import { PreferencesDialog } from './PreferencesDialog.tsx';

/**
 * Menu del profilo (ui.md §1): avatar in alto a destra; dentro nome, Impostazioni, Guida, Informazioni.
 * Novità ed Esci arrivano con l'accesso (passo 2 del backlog). Tastiera: frecce, Inizio, Fine, Invio, Esc.
 */
export function ProfileMenu({
  ownerName,
  info,
  theme,
  motion,
}: {
  ownerName: string;
  info: InfoProps;
  theme: Theme;
  motion: Motion;
}) {
  const [open, setOpen] = useState(false);
  const [dialog, setDialog] = useState<'prefs' | 'info' | null>(null);
  const anchor = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);

  const items = () => Array.from(menu.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []);

  useEffect(() => {
    if (!open) return;
    items()[0]?.focus();
    const onPointer = (e: PointerEvent) => {
      if (!anchor.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onPointer);
    return () => document.removeEventListener('pointerdown', onPointer);
  }, [open]);

  function close(returnFocus = true) {
    setOpen(false);
    if (returnFocus) button.current?.focus();
  }

  function onMenuKey(e: React.KeyboardEvent) {
    const list = items();
    const index = list.indexOf(document.activeElement as HTMLElement);
    const go = (i: number) => list[(i + list.length) % list.length]?.focus();
    if (e.key === 'Escape') {
      e.preventDefault();
      close();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      go(index + 1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      go(index - 1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      go(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      go(list.length - 1);
    } else if (e.key === 'Tab') {
      close(false);
    }
  }

  function openDialog(which: 'prefs' | 'info') {
    setOpen(false);
    setDialog(which);
  }

  return (
    <div className="menu-anchor" ref={anchor}>
      <button
        ref={button}
        type="button"
        className="avatar-button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls="profile-menu"
        aria-label={`Menu del profilo di ${ownerName}`}
        data-tip={ownerName}
        data-tip-align="end"
        onClick={() => setOpen((v) => !v)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' && !open) {
            e.preventDefault();
            setOpen(true);
          }
        }}
      >
        <Avatar name={ownerName} />
      </button>
      {open && (
        <div ref={menu} id="profile-menu" className="menu" role="menu" aria-label="Profilo" onKeyDown={onMenuKey}>
          <div className="menu-header">
            <Avatar name={ownerName} size="lg" />
            <div>
              <div className="menu-header-name">{ownerName}</div>
              <div className="menu-header-sub">Il tuo lettore di notizie</div>
            </div>
          </div>
          <button type="button" role="menuitem" className="menu-item" tabIndex={-1} onClick={() => openDialog('prefs')}>
            <Icon name="settings" />
            Impostazioni
          </button>
          <Link role="menuitem" className="menu-item" tabIndex={-1} href="/guida" onClick={() => setOpen(false)}>
            <Icon name="guide" />
            Guida
          </Link>
          <button type="button" role="menuitem" className="menu-item" tabIndex={-1} onClick={() => openDialog('info')}>
            <Icon name="info" />
            Informazioni
          </button>
        </div>
      )}
      <PreferencesDialog open={dialog === 'prefs'} onClose={() => setDialog(null)} initialTheme={theme} initialMotion={motion} returnFocus={button} />
      <InfoDialog open={dialog === 'info'} onClose={() => setDialog(null)} info={info} returnFocus={button} />
    </div>
  );
}
