import { getAnthropicClient, MODELS } from './client';
import { aiRateLimiter } from './rate-limiter';
import { buildTranslationPrompt } from './prompts/translate';
import { marked } from 'marked';
import type { GeneratedContent, FaqItem } from '@/types/article';

export async function translateArticle(
  contentMarkdown: string,
  faq: FaqItem[],
  sourceLocale: string,
  targetLocale: string,
): Promise<GeneratedContent> {
  const client = getAnthropicClient();
  const prompt = buildTranslationPrompt(
    contentMarkdown,
    JSON.stringify(faq),
    sourceLocale,
    targetLocale,
  );

  const response = await aiRateLimiter.execute(() =>
    client.messages.create({
      model: MODELS.fast,
      max_tokens: 4000,
      messages: [{ role: 'user', content: prompt }],
    }),
  );

  const text = response.content[0].type === 'text' ? response.content[0].text : '';

  try {
    const parsed = JSON.parse(text.trim());
    const translatedMarkdown = parsed.contentMarkdown || '';
    const translatedHtml = await marked(translatedMarkdown);
    const wordCount = translatedMarkdown.split(/\s+/).filter(Boolean).length;

    return {
      title: parsed.title || '',
      contentMarkdown: translatedMarkdown,
      contentHtml: translatedHtml,
      faq: parsed.faq || [],
      suggestedInternalLinks: [],
      wordCount,
    };
  } catch {
    console.error('[Translator] Failed to parse response:', text.slice(0, 200));
    throw new Error(`Failed to translate to ${targetLocale}`);
  }
}
