import { ICONS, type IconName } from './icons.generated.ts';

/** Icona Font Awesome Pro (VADEMECUM §8). Decorativa: il nome va sul pulsante o sul testo accanto. */
export function Icon({ name, className }: { name: IconName; className?: string }) {
  const icon = ICONS[name];
  return (
    <svg className={className ? `icon ${className}` : 'icon'} viewBox={icon.viewBox} aria-hidden="true" focusable="false">
      {icon.paths.map((p, i) => (
        <path key={i} d={p.d} opacity={p.secondary ? 0.4 : undefined} />
      ))}
    </svg>
  );
}
