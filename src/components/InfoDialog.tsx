'use client';

import Link from 'next/link';
import { useState, type RefObject } from 'react';
import { Icon } from './icons/Icon.tsx';
import { Modal } from './Modal.tsx';

export type InfoProps = {
  name: string;
  version: string;
  region: string;
  developer: string;
  build: string;
  supportLine: string;
};

/** Informazioni (ui.md §1): nome, versione, regione, sviluppatore, build e «Copia» per l'assistenza. */
export function InfoDialog({
  open,
  onClose,
  info,
  returnFocus,
}: {
  open: boolean;
  onClose: () => void;
  info: InfoProps;
  returnFocus: RefObject<HTMLElement | null>;
}) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(info.supportLine);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Informazioni" labelledBy="info-title" returnFocus={returnFocus}>
      <div className="about-head">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/icons/edicola-app-icon.svg" alt="" />
        <p className="about-name display">{info.name}</p>
      </div>
      <dl className="about-data">
        <dt>Versione</dt>
        <dd>v{info.version}</dd>
        <dt>Regione</dt>
        <dd>{info.region}</dd>
        <dt>Build</dt>
        <dd>{info.build}</dd>
        <dt>Sviluppatore</dt>
        <dd>
          <span className="about-developer">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="only-light" src="/logo-omnidea-sfondo-chiaro.svg" alt={info.developer} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="only-dark" src="/logo-omnidea-sfondo-scuro.svg" alt={info.developer} />
          </span>
        </dd>
      </dl>
      <div className="about-actions">
        <button type="button" className="button" onClick={copy}>
          <Icon name={copied ? 'check' : 'copy'} />
          {copied ? 'Copiato' : 'Copia'}
        </button>
        <Link className="button" href="/guida" onClick={onClose}>
          <Icon name="guide" />
          Leggi la guida
        </Link>
        <a className="button external-link" href="https://omnidea.it" target="_blank" rel="noopener noreferrer">
          omnidea.it
          <Icon name="external" />
          <span className="visually-hidden">(si apre in una nuova scheda)</span>
        </a>
      </div>
      <p className="visually-hidden" aria-live="polite">
        {copied ? 'Informazioni copiate negli appunti' : ''}
      </p>
    </Modal>
  );
}
