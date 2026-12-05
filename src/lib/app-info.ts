import pkg from '../../package.json' with { type: 'json' };

/**
 * Versione, regione, sviluppatore e build (ui.md §1): una sola fonte per la versione (package.json), la regione la
 * dice il server (APP_REGION nella spec dell'app), la build viene dal commit del deploy (COMMIT_HASH, da
 * `${_self.COMMIT_HASH}` di App Platform) e dalla data della build.
 */
export type AppInfo = {
  name: string;
  shortName: string;
  version: string;
  region: string;
  developer: string;
  commit: string | null;
  builtAt: string | null;
  demo: boolean;
};

export function appInfo(): AppInfo {
  const commit = process.env.COMMIT_HASH?.trim();
  return {
    name: 'rob-edicola',
    shortName: 'Edicola',
    version: pkg.version,
    region: process.env.APP_REGION?.trim() || 'Locale',
    developer: 'Omnidea',
    commit: commit ? commit.slice(0, 7) : null,
    builtAt: process.env.BUILD_TIME ?? null,
    demo: process.env.DEMO_MODE === '1',
  };
}

/** Testo da incollare in una richiesta di assistenza (pulsante Copia della modale Informazioni). */
export function supportLine(info: AppInfo): string {
  const build = info.commit ? `build ${info.commit}${info.builtAt ? ` (${info.builtAt.slice(0, 10)})` : ''}` : 'build locale';
  return `${info.name} v${info.version} · ${info.region} · ${build}`;
}
