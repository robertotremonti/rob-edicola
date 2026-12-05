import Link from 'next/link';
import { GUIDES, renderGuide, type GuideKey } from '@/lib/guides.ts';

export async function GuidePage({ guide }: { guide: GuideKey }) {
  const { html } = await renderGuide(guide);
  return (
    <>
      <nav className="guide-switch" aria-label="Guide">
        {(Object.keys(GUIDES) as GuideKey[]).map((key) => (
          <Link
            key={key}
            href={key === 'utente' ? '/guida' : `/guida/${key}`}
            className="page-link"
            aria-current={key === guide ? 'page' : undefined}
          >
            {GUIDES[key].label}
          </Link>
        ))}
      </nav>
      <article className="prose" dangerouslySetInnerHTML={{ __html: html }} />
    </>
  );
}
