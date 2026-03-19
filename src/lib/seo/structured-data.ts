import type { ArticleTranslation, Article } from '@/lib/db/schema';
import type { FaqItem } from '@/types/article';

export function generateArticleSchema(
  article: Article,
  translation: ArticleTranslation,
  siteUrl: string,
  locale: string,
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: translation.title,
    description: translation.metaDescription,
    datePublished: article.publishedAt?.toISOString(),
    dateModified: translation.updatedAt?.toISOString(),
    author: {
      '@type': 'Organization',
      name: 'Cuba Guida',
      url: siteUrl,
    },
    publisher: {
      '@type': 'Organization',
      name: 'Cuba Guida',
      url: siteUrl,
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `${siteUrl}/${locale}/${article.category}/${translation.slug}`,
    },
    inLanguage: locale,
    wordCount: translation.wordCount,
  };
}

export function generateFaqSchema(faq: FaqItem[]) {
  if (!faq || faq.length === 0) return null;

  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faq.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };
}

export function generateBreadcrumbSchema(
  items: Array<{ name: string; url: string }>,
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}
