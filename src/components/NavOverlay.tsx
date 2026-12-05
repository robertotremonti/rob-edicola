'use client';

/** Velo dietro il menu laterale aperto sul telefono e sul tablet: il clic fuori lo chiude (ui.md §1). */
export function NavOverlay() {
  return (
    <div
      className="nav-overlay"
      aria-hidden="true"
      onClick={() => {
        document.documentElement.dataset.navOpen = 'false';
      }}
    />
  );
}
