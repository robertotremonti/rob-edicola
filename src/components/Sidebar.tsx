import { loadSidebar, type Sidebar as SidebarData } from '@/lib/reader.ts';
import { SidebarNav } from './SidebarNav.tsx';

/** Menu laterale con i dati dal database; se il database non risponde lo dice, e il resto dell'app funziona. */
export async function Sidebar({ footer }: { footer: string }) {
  let data: SidebarData | null = null;
  try {
    data = await loadSidebar();
  } catch (err) {
    console.error('[sidebar] lettura dei feed non riuscita:', (err as Error).message);
  }
  return (
    <aside id="sidebar" className="sidebar" aria-label="Menu">
      <div className="sidebar-scroll">
        {data ? (
          // senza <Suspense>: le pagine sono tutte dinamiche (cookie del tema) e il menu deve esserci già all'apertura,
          // non comparire dopo (React 19 ritarda la comparsa dei blocchi sospesi)
          <SidebarNav data={data} />
        ) : (
          <p className="inline-error" role="alert">
            Non riesco a leggere i feed in questo momento. Ricarica la pagina tra poco.
          </p>
        )}
      </div>
      <div className="sidebar-footer">{footer}</div>
    </aside>
  );
}
