import { db } from '@/lib/db/client';
import { articles, articleTranslations } from '@/lib/db/schema';
import { eq, and, lte, sql } from 'drizzle-orm';

const MAX_ARTICLES_PER_DAY = 5;

export async function getArticlesToPublish(): Promise<
  Array<{
    article: typeof articles.$inferSelect;
    translation: typeof articleTranslations.$inferSelect;
  }>
> {
  // Check how many articles were published today
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const publishedToday = await db
    .select({ count: sql<number>`count(*)` })
    .from(articles)
    .where(
      and(
        eq(articles.status, 'published'),
        sql`${articles.publishedAt} >= ${todayStart}`,
      ),
    );

  const todayCount = Number(publishedToday[0]?.count || 0);
  const remaining = Math.max(0, MAX_ARTICLES_PER_DAY - todayCount);

  if (remaining === 0) return [];

  // Get scheduled articles ready to publish, ordered by priority
  const results = await db
    .select()
    .from(articles)
    .innerJoin(articleTranslations, eq(articles.id, articleTranslations.articleId))
    .where(
      and(
        eq(articles.status, 'scheduled'),
        lte(articles.publishAt, new Date()),
        eq(articleTranslations.locale, 'it'),
        eq(articleTranslations.status, 'generated'),
      ),
    )
    .orderBy(sql`${articles.internalScore} DESC`)
    .limit(remaining);

  return results.map((r) => ({
    article: r.articles,
    translation: r.article_translations,
  }));
}
