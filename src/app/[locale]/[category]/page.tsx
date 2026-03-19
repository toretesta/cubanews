import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { getPublishedArticles } from '@/lib/db/queries/articles';
import { ArticleCard } from '@/components/article/ArticleCard';
import { getCategoryBySlug, getCategorySlug, CATEGORIES, LOCALES, type Locale, type Category } from '@/lib/i18n/config';

export function generateStaticParams() {
  const params: Array<{ locale: string; category: string }> = [];
  for (const locale of LOCALES) {
    for (const category of CATEGORIES) {
      params.push({
        locale,
        category: getCategorySlug(category, locale),
      });
    }
  }
  return params;
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ locale: string; category: string }>;
}) {
  const { locale, category: categorySlug } = await params;
  const category = getCategoryBySlug(categorySlug, locale as Locale);

  if (!category) {
    notFound();
  }

  const t = await getTranslations('nav');

  let articles: Array<{
    article_translations: { title: string; slug: string; metaDescription: string | null; wordCount: number | null; status: string };
    articles: { category: string; type: string; publishedAt: Date | null };
  }> = [];

  try {
    articles = await getPublishedArticles(locale, category, 20);
  } catch {
    // DB not ready
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-8">
        {t(category)}
      </h1>

      {articles.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {articles.map((item) => (
            <ArticleCard
              key={item.article_translations.slug}
              title={item.article_translations.title}
              description={item.article_translations.metaDescription || ''}
              slug={item.article_translations.slug}
              category={item.articles.category}
              categorySlug={categorySlug}
              locale={locale}
              publishedAt={item.articles.publishedAt}
              articleType={item.articles.type}
            />
          ))}
        </div>
      ) : (
        <p className="text-gray-500 text-center py-12">
          Nessun articolo in questa categoria.
        </p>
      )}
    </div>
  );
}
