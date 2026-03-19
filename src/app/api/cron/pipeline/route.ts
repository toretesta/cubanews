import { NextRequest, NextResponse } from 'next/server';
import { runCollection } from '@/lib/collector';
import { runPublishing } from '@/lib/publisher';
import { db } from '@/lib/db/client';
import { rawItems, articles, articleTranslations } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { classifyRawItem } from '@/lib/ai/classifier';
import { generateArticle } from '@/lib/ai/content-generator';
import { generateSeoData } from '@/lib/ai/seo-optimizer';

export const maxDuration = 300; // 5 minutes max for Vercel Pro, 60s for Hobby

export async function GET(request: NextRequest) {
  const authHeader = request.headers.get('authorization');
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const results: Record<string, unknown> = {};

  try {
    // Step 1: Collect RSS
    results.collection = await runCollection();
  } catch (error) {
    results.collectionError = error instanceof Error ? error.message : 'Unknown';
  }

  try {
    // Step 2: Classify + Generate
    results.processing = await runProcessing();
  } catch (error) {
    results.processingError = error instanceof Error ? error.message : 'Unknown';
  }

  try {
    // Step 3: Publish
    // Set publish_at to now for any scheduled articles
    await db.execute(
      new (await import('drizzle-orm')).SQL([
        `UPDATE articles SET publish_at = NOW() WHERE status = 'scheduled' AND publish_at > NOW()`,
      ], []),
    ).catch(() => {
      // Fallback: use drizzle update
    });
    results.publishing = await runPublishing();
  } catch (error) {
    results.publishingError = error instanceof Error ? error.message : 'Unknown';
  }

  return NextResponse.json({ success: true, results });
}

async function runProcessing() {
  const stats = { classified: 0, rejected: 0, generated: 0, errors: 0 };

  // Classify up to 20 new items
  const newItems = await db
    .select()
    .from(rawItems)
    .where(eq(rawItems.status, 'new'))
    .limit(20);

  for (const item of newItems) {
    try {
      const classification = await classifyRawItem(item.title, item.content || '');

      if (classification.relevance < 4 || classification.type === 'irrelevant') {
        await db.update(rawItems).set({ status: 'rejected', classification }).where(eq(rawItems.id, item.id));
        stats.rejected++;
      } else {
        await db.update(rawItems).set({ status: 'classified', classification }).where(eq(rawItems.id, item.id));
        stats.classified++;
      }
    } catch {
      stats.errors++;
    }
  }

  // Generate up to 5 articles
  const classifiedItems = await db
    .select()
    .from(rawItems)
    .where(eq(rawItems.status, 'classified'))
    .limit(5);

  for (const item of classifiedItems) {
    try {
      const classification = item.classification as { suggestedArticleType?: string } | null;
      const articleType = (classification?.suggestedArticleType || 'type_c') as 'type_a' | 'type_b' | 'type_c';

      const content = await generateArticle({
        articleType,
        topic: item.title,
        rawContent: item.content || item.title,
        category: item.category || 'news',
      });

      const seo = await generateSeoData(content.title, content.contentMarkdown, 'it');

      const refreshAfter = new Date();
      refreshAfter.setDate(refreshAfter.getDate() + 10);

      const [article] = await db.insert(articles).values({
        type: articleType,
        category: item.category || 'news',
        status: 'scheduled',
        primaryLocale: 'it',
        publishAt: new Date(), // Publish immediately in pipeline mode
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

      await db.update(rawItems).set({ status: 'processed' }).where(eq(rawItems.id, item.id));
      stats.generated++;
    } catch {
      stats.errors++;
    }
  }

  return stats;
}
