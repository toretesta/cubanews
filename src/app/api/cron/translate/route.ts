import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/client';
import { articles, articleTranslations } from '@/lib/db/schema';
import { eq, and, sql } from 'drizzle-orm';
import { translateArticle } from '@/lib/ai/translator';
import { generateSeoData } from '@/lib/ai/seo-optimizer';
import { LOCALES } from '@/lib/i18n/config';
import type { FaqItem } from '@/types/article';

const TRANSLATION_PRIORITY: string[] = ['en', 'es', 'fr', 'de', 'pt', 'nl', 'tr', 'ru', 'zh', 'ja'];
const MAX_TRANSLATIONS_PER_RUN = 10;

export async function POST(request: NextRequest) {
  const authHeader = request.headers.get('authorization');
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const result = await runTranslation();
    return NextResponse.json({ success: true, result });
  } catch (error) {
    console.error('[Cron:Translate] Error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 },
    );
  }
}

export async function GET(request: NextRequest) {
  return POST(request);
}

async function runTranslation() {
  const stats = { translated: 0, errors: 0 };
  let count = 0;

  // Get published articles with Italian translations
  const publishedArticles = await db
    .select({
      articleId: articles.id,
      translationId: articleTranslations.id,
      contentMarkdown: articleTranslations.contentMarkdown,
      title: articleTranslations.title,
      faqJson: articleTranslations.faqJson,
      category: articles.category,
    })
    .from(articles)
    .innerJoin(articleTranslations, eq(articles.id, articleTranslations.articleId))
    .where(
      and(
        eq(articles.status, 'published'),
        eq(articleTranslations.locale, 'it'),
        eq(articleTranslations.status, 'published'),
      ),
    )
    .limit(20);

  for (const article of publishedArticles) {
    if (count >= MAX_TRANSLATIONS_PER_RUN) break;

    // Find which locales are missing
    const existingTranslations = await db
      .select({ locale: articleTranslations.locale })
      .from(articleTranslations)
      .where(eq(articleTranslations.articleId, article.articleId));

    const existingLocales = new Set(existingTranslations.map(t => t.locale));

    for (const targetLocale of TRANSLATION_PRIORITY) {
      if (count >= MAX_TRANSLATIONS_PER_RUN) break;
      if (existingLocales.has(targetLocale)) continue;

      try {
        const faq = (article.faqJson || []) as FaqItem[];
        const translated = await translateArticle(
          article.contentMarkdown || '',
          faq,
          'it',
          targetLocale,
        );

        const seo = await generateSeoData(translated.title, translated.contentMarkdown, targetLocale);

        await db.insert(articleTranslations).values({
          articleId: article.articleId,
          locale: targetLocale,
          title: translated.title,
          slug: seo.slug,
          metaTitle: seo.metaTitle,
          metaDescription: seo.metaDescription,
          contentHtml: translated.contentHtml,
          contentMarkdown: translated.contentMarkdown,
          primaryKeyword: seo.primaryKeyword,
          secondaryKeywords: seo.secondaryKeywords,
          faqJson: translated.faq,
          wordCount: translated.wordCount,
          status: 'published',
        });

        stats.translated++;
        count++;
      } catch (error) {
        console.error(`[Translate] Error translating ${article.articleId} to ${targetLocale}:`, error);
        stats.errors++;
      }
    }
  }

  console.log('[Translate]', stats);
  return stats;
}
