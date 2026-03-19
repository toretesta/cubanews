import { getAnthropicClient, MODELS } from './client';
import { aiRateLimiter } from './rate-limiter';
import { buildClassificationPrompt } from './prompts/classify';
import type { ClassificationResult } from '@/types/article';

export async function classifyRawItem(
  title: string,
  content: string,
): Promise<ClassificationResult> {
  const client = getAnthropicClient();
  const prompt = buildClassificationPrompt(title, content);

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
      relevance: parsed.relevance ?? 0,
      type: parsed.type ?? 'irrelevant',
      suggestedArticleType: parsed.suggestedArticleType ?? null,
      topics: parsed.topics ?? [],
      reasoning: parsed.reasoning ?? '',
    };
  } catch {
    console.error('[Classifier] Failed to parse response:', text);
    return {
      relevance: 0,
      type: 'irrelevant',
      suggestedArticleType: null,
      topics: [],
      reasoning: 'Failed to parse AI response',
    };
  }
}
