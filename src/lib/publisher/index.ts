import { db } from '@/lib/db/client';
import { articles, articleTranslations, publishLog } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { getArticlesToPublish } from './scheduler';
import { injectAffiliateLinks } from './affiliate-injector';
import { injectCta } from './cta-injector';

export interface PublishResult {
  published: number;
  errors: number;
  articleIds: string[];
}

export async function runPublishing(): Promise<PublishResult> {
  const result: PublishResult = { published: 0, errors: 0, articleIds: [] };

  const toPublish = await getArticlesToPublish();

  for (const { article, translation } of toPublish) {
    try {
      let html = translation.contentHtml || '';

      // Inject affiliate links
      const { html: withAffiliates, injectedLinks } = await injectAffiliateLinks(
        html,
        article.category,
        'it',
      );
      html = withAffiliates;

      // Inject CTAs
      html = injectCta(html, article.type, 'it');

      // Update translation
      await db.update(articleTranslations).set({
        contentHtml: html,
        affiliateLinksJson: injectedLinks,
        status: 'published',
        updatedAt: new Date(),
      }).where(eq(articleTranslations.id, translation.id));

      // Update article status
      await db.update(articles).set({
        status: 'published',
        publishedAt: new Date(),
        updatedAt: new Date(),
      }).where(eq(articles.id, article.id));

      // Log publish action
      await db.insert(publishLog).values({
        articleId: article.id,
        action: 'created',
        locale: 'it',
        details: { affiliateLinks: injectedLinks.length },
      });

      result.published++;
      result.articleIds.push(article.id);

    } catch (error) {
      console.error(`[Publisher] Error publishing article ${article.id}:`, error);
      result.errors++;
    }
  }

  console.log('[Publisher]', result);
  return result;
}
