import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getPublishedArticleBySlug, getTranslationsForArticle, getAllPublishedSlugs } from '@/lib/db/queries/articles';
import { generateArticleMetadata } from '@/lib/seo/metadata';
import { generateArticleSchema, generateFaqSchema, generateBreadcrumbSchema } from '@/lib/seo/structured-data';
import { ArticleHeader } from '@/components/article/ArticleHeader';
import { ArticleBody } from '@/components/article/ArticleBody';
import { FaqSection } from '@/components/article/FaqSection';
import { getCategoryBySlug, getCategorySlug, LOCALE_NAMES, type Locale, type Category } from '@/lib/i18n/config';
import type { FaqItem } from '@/types/article';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://cubaguida.com';

export async function generateStaticParams() {
  try {
    const slugs = await getAllPublishedSlugs();
    return slugs.map((s) => ({
      locale: s.locale,
      category: getCategorySlug(s.category as Category, s.locale as Locale),
      slug: s.slug,
    }));
  } catch {
    return [];
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; category: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, category: categorySlug, slug } = await params;

  try {
    const result = await getPublishedArticleBySlug(locale, slug);
    if (!result) return {};

    const allTranslations = await getTranslationsForArticle(result.article.id);

    return generateArticleMetadata(
      result.translation,
      allTranslations.map(t => ({ locale: t.locale, slug: t.slug })),
      categorySlug,
      locale,
    );
  } catch {
    return {};
  }
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ locale: string; category: string; slug: string }>;
}) {
  const { locale, category: categorySlug, slug } = await params;

  let result;
  try {
    result = await getPublishedArticleBySlug(locale, slug);
  } catch {
    notFound();
  }

  if (!result) {
    notFound();
  }

  const { article, translation } = result;
  const category = getCategoryBySlug(categorySlug, locale as Locale);
  const faq = (translation.faqJson || []) as FaqItem[];

  // Structured data
  const articleSchema = generateArticleSchema(article, translation, SITE_URL, locale);
  const faqSchema = generateFaqSchema(faq);
  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: 'Home', url: `${SITE_URL}/${locale}` },
    { name: category || categorySlug, url: `${SITE_URL}/${locale}/${categorySlug}` },
    { name: translation.title, url: `${SITE_URL}/${locale}/${categorySlug}/${slug}` },
  ]);

  return (
    <article className="max-w-3xl mx-auto">
      {/* Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      {faqSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      )}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      {/* Breadcrumbs */}
      <nav className="text-sm text-gray-500 mb-6" aria-label="Breadcrumb">
        <ol className="flex items-center gap-1">
          <li><a href={`/${locale}`} className="hover:text-gray-700">Home</a></li>
          <li>/</li>
          <li><a href={`/${locale}/${categorySlug}`} className="hover:text-gray-700 capitalize">{category || categorySlug}</a></li>
          <li>/</li>
          <li className="text-gray-700 truncate max-w-xs">{translation.title}</li>
        </ol>
      </nav>

      <ArticleHeader
        title={translation.title}
        category={category || categorySlug}
        publishedAt={article.publishedAt}
        updatedAt={translation.updatedAt}
        locale={locale}
        wordCount={translation.wordCount}
      />

      <ArticleBody contentHtml={translation.contentHtml || ''} />

      <FaqSection faq={faq} />
    </article>
  );
}
