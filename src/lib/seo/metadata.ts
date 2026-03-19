import type { Metadata } from 'next';
import type { ArticleTranslation } from '@/lib/db/schema';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://cubaguida.com';

export function generateArticleMetadata(
  translation: ArticleTranslation,
  allTranslations: Array<{ locale: string; slug: string }>,
  category: string,
  locale: string,
): Metadata {
  const canonical = `${SITE_URL}/${locale}/${category}/${translation.slug}`;

  const languages: Record<string, string> = {};
  for (const t of allTranslations) {
    languages[t.locale] = `${SITE_URL}/${t.locale}/${category}/${t.slug}`;
  }
  languages['x-default'] = languages['it'] || canonical;

  return {
    title: translation.metaTitle || translation.title,
    description: translation.metaDescription || '',
    alternates: {
      canonical,
      languages,
    },
    openGraph: {
      title: translation.metaTitle || translation.title,
      description: translation.metaDescription || '',
      url: canonical,
      siteName: 'Cuba Guida',
      locale,
      type: 'article',
    },
    twitter: {
      card: 'summary_large_image',
      title: translation.metaTitle || translation.title,
      description: translation.metaDescription || '',
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}
