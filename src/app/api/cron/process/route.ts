import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/client';
import { rawItems, articles, articleTranslations } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { classifyRawItem } from '@/lib/ai/classifier';
import { generateArticle } from '@/lib/ai/content-generator';
import { generateSeoData } from '@/lib/ai/seo-optimizer';

export async function POST(request: NextRequest) {
  const authHeader = request.headers.get('authorization');
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const result = await runProcessing();
    return NextResponse.json({ success: true, result });
  } catch (error) {
    console.error('[Cron:Process] Error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 },
    );
  }
}

export async function GET(request: NextRequest) {
  return POST(request);
}

async function runProcessing() {
  const stats = { classified: 0, rejected: 0, generated: 0, errors: 0 };

  // Step 1: Classify new raw items
  const newItems = await db
    .select()
    .from(rawItems)
    .where(eq(rawItems.status, 'new'))
    .limit(20);

  for (const item of newItems) {
    try {
      const classification = await classifyRawItem(item.title, item.content || '');

      if (classification.relevance < 4 || classification.type === 'irrelevant') {
        await db.update(rawItems).set({
          status: 'rejected',
          classification,
        }).where(eq(rawItems.id, item.id));
        stats.rejected++;
        continue;
      }

      await db.update(rawItems).set({
        status: 'classified',
        classification,
      }).where(eq(rawItems.id, item.id));
      stats.classified++;
    } catch (error) {
      console.error(`[Process] Classification error for item ${item.id}:`, error);
      stats.errors++;
    }
  }

  // Step 2: Generate articles from classified items
  const classifiedItems = await db
    .select()
    .from(rawItems)
    .where(eq(rawItems.status, 'classified'))
    .limit(5);

  for (const item of classifiedItems) {
    try {
      const classification = item.classification as {
        suggestedArticleType?: string;
        topics?: string[];
      } | null;

      const articleType = (classification?.suggestedArticleType || 'type_c') as 'type_a' | 'type_b' | 'type_c';
      const category = item.category || 'news';

      // Generate content
      const content = await generateArticle({
        articleType,
        topic: item.title,
        rawContent: item.content || item.title,
        category,
        existingTopics: [],
      });

      // Generate SEO data
      const seo = await generateSeoData(content.title, content.contentMarkdown, 'it');

      // Schedule publish 1-3 hours from now
      const publishAt = new Date();
      publishAt.setHours(publishAt.getHours() + 1 + Math.floor(Math.random() * 3));

      // Refresh after 10 days
      const refreshAfter = new Date();
      refreshAfter.setDate(refreshAfter.getDate() + 10);

      // Insert article + translation
      const [article] = await db.insert(articles).values({
        type: articleType,
        category,
        status: 'scheduled',
        primaryLocale: 'it',
        publishAt,
        refreshAfter,
        sourceRawItemIds: [item.id],
        internalScore: articleType === 'type_a' ? 80 : articleType === 'type_b' ? 60 : 40,
      }).returning();

      await db.insert(articleTranslations).values({
        articleId: article.id,
        locale: 'it',
        title: content.title,
        slug: seo.slug,
        metaTitle: seo.metaTitle,
        metaDescription: seo.metaDescription,
        contentHtml: content.contentHtml,
        contentMarkdown: content.contentMarkdown,
        primaryKeyword: seo.primaryKeyword,
        secondaryKeywords: seo.secondaryKeywords,
        faqJson: content.faq,
        wordCount: content.wordCount,
        status: 'generated',
      });

      // Mark raw item as processed
      await db.update(rawItems).set({ status: 'processed' }).where(eq(rawItems.id, item.id));
      stats.generated++;

    } catch (error) {
      console.error(`[Process] Generation error for item ${item.id}:`, error);
      stats.errors++;
    }
  }

  console.log('[Process]', stats);
  return stats;
}
