import { getTranslations } from 'next-intl/server';
import { getPublishedArticles } from '@/lib/db/queries/articles';
import { ArticleCard } from '@/components/article/ArticleCard';
import { getCategorySlug, type Locale, type Category } from '@/lib/i18n/config';

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations('site');

  let articles: Array<{
    article_translations: { title: string; slug: string; metaDescription: string | null; wordCount: number | null; status: string };
    articles: { category: string; type: string; publishedAt: Date | null };
  }> = [];

  try {
    articles = await getPublishedArticles(locale, undefined, 12);
  } catch {
    // DB not yet set up, show empty state
  }

  return (
    <div>
      <section className="mb-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-3">
          {t('name')}
        </h1>
        <p className="text-lg text-gray-600 max-w-2xl">
          {t('description')}
        </p>
      </section>

      {articles.length > 0 ? (
        <section>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {articles.map((item) => (
              <ArticleCard
                key={item.article_translations.slug}
                title={item.article_translations.title}
                description={item.article_translations.metaDescription || ''}
                slug={item.article_translations.slug}
                category={item.articles.category}
                categorySlug={getCategorySlug(item.articles.category as Category, locale as Locale)}
                locale={locale}
                publishedAt={item.articles.publishedAt}
                articleType={item.articles.type}
              />
            ))}
          </div>
        </section>
      ) : (
        <section className="text-center py-16 text-gray-500">
          <p className="text-lg">Nessun articolo ancora pubblicato.</p>
          <p className="text-sm mt-2">Il sistema sta raccogliendo e generando contenuti...</p>
        </section>
      )}
    </div>
  );
}
