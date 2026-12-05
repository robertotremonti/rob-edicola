import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { GuidePage } from '@/components/GuidePage.tsx';
import { GUIDES, isGuideKey } from '@/lib/guides.ts';

type Props = { params: Promise<{ guide: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { guide } = await params;
  return { title: isGuideKey(guide) ? GUIDES[guide].label : 'Guida' };
}

export default async function Guide({ params }: Props) {
  const { guide } = await params;
  if (!isGuideKey(guide) || guide === 'utente') notFound();
  return <GuidePage guide={guide} />;
}
