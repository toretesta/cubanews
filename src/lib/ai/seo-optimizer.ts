import { getAnthropicClient, MODELS } from './client';
import { aiRateLimiter } from './rate-limiter';
import { buildSeoPrompt } from './prompts/seo';
import type { SeoData } from '@/types/article';

export async function generateSeoData(
  title: string,
  contentSnippet: string,
  locale: string,
): Promise<SeoData> {
  const client = getAnthropicClient();
  const prompt = buildSeoPrompt(title, contentSnippet, locale);

  const response = await aiRateLimiter.execute(() =>
    client.messages.create({
      model: MODELS.fast,
      max_tokens: 500,
      messages: [{ role: 'user', content: prompt }],
    }),
  );

  const text = response.content[0].type === 'text' ? response.content[0].text : '';

  try {
    const parsed = JSON.parse(text.trim());
    return {
      metaTitle: (parsed.metaTitle || title).slice(0, 60),
      metaDescription: (parsed.metaDescription || '').slice(0, 160),
      primaryKeyword: parsed.primaryKeyword || '',
      secondaryKeywords: parsed.secondaryKeywords || [],
      slug: sanitizeSlug(parsed.slug || title),
    };
  } catch {
    console.error('[SEO] Failed to parse response:', text);
    return {
      metaTitle: title.slice(0, 60),
      metaDescription: '',
      primaryKeyword: '',
      secondaryKeywords: [],
      slug: sanitizeSlug(title),
    };
  }
}

function sanitizeSlug(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 100);
}
