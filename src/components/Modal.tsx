'use client';

import { useEffect, useRef, type ReactNode, type RefObject } from 'react';
import { Icon } from './icons/Icon.tsx';

/**
 * Modale dell'app (ui.md §4, §5) su <dialog>: titolo e X in alto, Esc e clic fuori chiudono, il fuoco torna a
 * `returnFocus` (chi l'ha aperta: la voce di un menu sparisce, quindi si indica il pulsante del menu). Mai le finestre
 * del browser.
 */
export function Modal({
  open,
  title,
  onClose,
  children,
  labelledBy,
  returnFocus,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  labelledBy: string;
  returnFocus: RefObject<HTMLElement | null>;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) {
      dialog.close();
      returnFocus.current?.focus();
    }
  }, [open, returnFocus]);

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
