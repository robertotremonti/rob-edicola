import type { Metadata } from 'next';
import { GuidePage } from '@/components/GuidePage.tsx';

export const metadata: Metadata = { title: 'Guida' };

export default function Guide() {
  return <GuidePage guide="utente" />;
}
