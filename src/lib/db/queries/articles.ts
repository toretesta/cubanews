import { db } from '../client';
import { articles, articleTranslations, type NewArticle, type NewArticleTranslation } from '../schema';
import { eq, and, lte, sql } from 'drizzle-orm';

export async function getPublishedArticleBySlug(locale: string, slug: string) {
  const results = await db
    .select()
    .from(articleTranslations)
    .innerJoin(articles, eq(articleTranslations.articleId, articles.id))
    .where(
      and(
        eq(articleTranslations.locale, locale),
        eq(articleTranslations.slug, slug),
        eq(articleTranslations.status, 'published'),
      ),
    )
    .limit(1);

  if (results.length === 0) return null;
  return {
    article: results[0].articles,
    translation: results[0].article_translations,
  };
}

export async function getTranslationsForArticle(articleId: string) {
  return db
    .select()
    .from(articleTranslations)
    .where(
      and(
        eq(articleTranslations.articleId, articleId),
        eq(articleTranslations.status, 'published'),
      ),
    );
}

export async function getPublishedArticles(locale: string, category?: string, limit = 20, offset = 0) {
  const conditions = [
    eq(articleTranslations.locale, locale),
    eq(articleTranslations.status, 'published'),
  ];

  if (category) {
    conditions.push(eq(articles.category, category));
  }

  return db
    .select()
    .from(articleTranslations)
    .innerJoin(articles, eq(articleTranslations.articleId, articles.id))
    .where(and(...conditions))
    .orderBy(sql`${articles.publishedAt} DESC NULLS LAST`)
    .limit(limit)
    .offset(offset);
}

export async function getAllPublishedSlugs() {
  return db
    .select({
      locale: articleTranslations.locale,
      slug: articleTranslations.slug,
      category: articles.category,
    })
    .from(articleTranslations)
    .innerJoin(articles, eq(articleTranslations.articleId, articles.id))
    .where(eq(articleTranslations.status, 'published'));
}

export async function getScheduledArticles() {
  return db
    .select()
    .from(articles)
    .where(
      and(
        eq(articles.status, 'scheduled'),
        lte(articles.publishAt, new Date()),
      ),
    )
    .limit(5);
}

export async function getArticlesForRefresh() {
  return db
    .select()
    .from(articles)
    .where(
      and(
        eq(articles.status, 'published'),
        lte(articles.refreshAfter, new Date()),
      ),
    )
    .limit(5);
}

export async function createArticleWithTranslation(
  articleData: NewArticle,
  translationData: Omit<NewArticleTranslation, 'articleId'>,
) {
  const [article] = await db.insert(articles).values(articleData).returning();
  const [translation] = await db
    .insert(articleTranslations)
    .values({ ...translationData, articleId: article.id })
    .returning();
  return { article, translation };
}

export async function updateArticleStatus(articleId: string, status: 'draft' | 'scheduled' | 'published' | 'archived') {
  const updates: Record<string, unknown> = { status, updatedAt: new Date() };
  if (status === 'published') updates.publishedAt = new Date();

  return db.update(articles).set(updates).where(eq(articles.id, articleId));
}
