import type { CSSProperties } from 'react';
import { avatarColor, initials } from '@/lib/avatar.ts';

export function Avatar({ name, size = 'md' }: { name: string; size?: 'md' | 'lg' }) {
  return (
    <span
      className={size === 'lg' ? 'avatar avatar-lg' : 'avatar'}
      style={{ '--avatar-bg': avatarColor(name) } as CSSProperties}
      aria-hidden="true"
    >
      {initials(name)}
    </span>
  );
}
