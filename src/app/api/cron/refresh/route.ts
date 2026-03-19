import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/client';
import { articles, articleTranslations, rawItems } from '@/lib/db/schema';
import { eq, and, gte } from 'drizzle-orm';
import { getArticlesForRefresh } from '@/lib/db/queries/articles';
import { getAnthropicClient, MODELS } from '@/lib/ai/client';
import { aiRateLimiter } from '@/lib/ai/rate-limiter';
import { marked } from 'marked';

export async function POST(request: NextRequest) {
  const authHeader = request.headers.get('authorization');
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const result = await runRefresh();
    return NextResponse.json({ success: true, result });
  } catch (error) {
    console.error('[Cron:Refresh] Error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 },
    );
  }
}

export async function GET(request: NextRequest) {
  return POST(request);
}

async function runRefresh() {
  const stats = { refreshed: 0, skipped: 0, errors: 0 };
  const staleArticles = await getArticlesForRefresh();

  for (const article of staleArticles) {
    try {
      // Get current Italian translation
      const [translation] = await db
        .select()
        .from(articleTranslations)
        .where(
          and(
            eq(articleTranslations.articleId, article.id),
            eq(articleTranslations.locale, 'it'),
          ),
        )
        .limit(1);

      if (!translation) continue;

      // Get recent raw items in the same category
      const recentItems = await db
        .select()
        .from(rawItems)
        .where(
          and(
            eq(rawItems.category, article.category),
            eq(rawItems.status, 'processed'),
            gte(rawItems.createdAt, article.lastRefreshedAt || article.createdAt),
          ),
        )
        .limit(5);

      if (recentItems.length === 0) {
        // No new data, skip but extend refresh timer
        const nextRefresh = new Date();
        nextRefresh.setDate(nextRefresh.getDate() + 10);
        await db.update(articles).set({
          refreshAfter: nextRefresh,
          lastRefreshedAt: new Date(),
        }).where(eq(articles.id, article.id));
        stats.skipped++;
        continue;
      }

      const newInfo = recentItems.map(i => `- ${i.title}: ${(i.content || '').slice(0, 200)}`).join('\n');

      const client = getAnthropicClient();
      const response = await aiRateLimiter.execute(() =>
        client.messages.create({
          model: MODELS.fast,
          max_tokens: 4000,
          messages: [{
            role: 'user',
            content: `Sei un esperto di Cuba. Ecco un articolo esistente e nuove informazioni disponibili.

ARTICOLO ATTUALE:
${translation.contentMarkdown}

NUOVE INFORMAZIONI:
${newInfo}

Se le nuove informazioni sono significative e dovrebbero essere integrate nell'articolo, aggiorna l'articolo integrandole.
Se le nuove informazioni non sono rilevanti, rispondi con: {"noUpdate": true}

Rispondi con JSON (senza backtick):
{
  "noUpdate": false,
  "contentMarkdown": "<articolo aggiornato completo>",
  "title": "<titolo aggiornato se necessario>"
}`,
          }],
        }),
      );

      const text = response.content[0].type === 'text' ? response.content[0].text : '';
      const parsed = JSON.parse(text.trim());

      if (parsed.noUpdate) {
        stats.skipped++;
      } else {
        const contentHtml = await marked(parsed.contentMarkdown);
        await db.update(articleTranslations).set({
          contentMarkdown: parsed.contentMarkdown,
          contentHtml,
          title: parsed.title || translation.title,
          version: (translation.version || 1) + 1,
          updatedAt: new Date(),
        }).where(eq(articleTranslations.id, translation.id));
        stats.refreshed++;
      }

      const nextRefresh = new Date();
      nextRefresh.setDate(nextRefresh.getDate() + 10);
      await db.update(articles).set({
        refreshAfter: nextRefresh,
        lastRefreshedAt: new Date(),
        updatedAt: new Date(),
      }).where(eq(articles.id, article.id));

    } catch (error) {
      console.error(`[Refresh] Error refreshing article ${article.id}:`, error);
      stats.errors++;
    }
  }

  console.log('[Refresh]', stats);
  return stats;
}
