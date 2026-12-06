'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import type { Motion, Theme } from '@/lib/preferences.ts';
import { Icon } from './icons/Icon.tsx';
import type { InfoProps } from './InfoDialog.tsx';
import { ProfileMenu } from './ProfileMenu.tsx';

/** Barra in alto nera con la linea da 4 px del marchio (ui.md §1, §2). Prende l'ombra quando il contenuto scorre. */
export function TopBar(props: { shortName: string; ownerName: string; info: InfoProps; theme: Theme; motion: Motion }) {
  const [scrolled, setScrolled] = useState(false);
  const [navOpen, setNavOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 0);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // il menu laterale sul telefono e sul tablet: stato su <html>, chiuso da SidebarNav (Esc, clic fuori, scelta)
  useEffect(() => {
    const html = document.documentElement;
    const observer = new MutationObserver(() => setNavOpen(html.dataset.navOpen === 'true'));
    observer.observe(html, { attributes: true, attributeFilter: ['data-nav-open'] });
    return () => observer.disconnect();
  }, []);

  return (
    <header className="topbar" data-scrolled={scrolled}>
      <div className="topbar-inner">
        <button
          type="button"
          className="bar-icon-button nav-toggle"
          aria-label={navOpen ? 'Chiudi il menu' : 'Apri il menu'}
          aria-expanded={navOpen}
          aria-controls="sidebar"
          data-tip={navOpen ? 'Chiudi il menu' : 'Apri il menu'}
          data-tip-align="start"
          onClick={() => {
            document.documentElement.dataset.navOpen = navOpen ? 'false' : 'true';
          }}
        >
          <Icon name={navOpen ? 'close' : 'menu'} />
        </button>
        <Link href="/" className="app-brand">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/icons/edicola-app-icon.svg" alt="" />
          <span className="display">{props.shortName}</span>
        </Link>
        <div className="topbar-spacer" />
        <ProfileMenu ownerName={props.ownerName} info={props.info} theme={props.theme} motion={props.motion} />
      </div>
      <div className="topbar-line" />
    </header>
  );
}
