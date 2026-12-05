'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { Icon } from './icons/Icon.tsx';

/**
 * Modale dell'app (ui.md §4, §5) su <dialog>: titolo e X in alto, Esc e clic fuori chiudono, il fuoco torna a chi
 * l'ha aperta. Mai le finestre del browser.
 */
export function Modal({
  open,
  title,
  onClose,
  children,
  labelledBy,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  labelledBy: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      const opener = document.activeElement as HTMLElement | null;
      dialog.showModal();
      return () => opener?.focus?.();
    }
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className="modal"
      aria-labelledby={labelledBy}
      onClose={onClose}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
    >
      {open && (
        <>
          <div className="modal-header">
            <h2 id={labelledBy} className="modal-title display">
              {title}
            </h2>
            <button type="button" className="icon-button" aria-label="Chiudi" data-tip="Chiudi" data-tip-align="end" onClick={onClose}>
              <Icon name="close" />
            </button>
          </div>
          <div className="modal-body">{children}</div>
        </>
      )}
    </dialog>
  );
}
