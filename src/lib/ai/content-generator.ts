import { getAnthropicClient, MODELS } from './client';
import { aiRateLimiter } from './rate-limiter';
import { buildTypeAPrompt } from './prompts/generate-type-a';
import { buildTypeBPrompt } from './prompts/generate-type-b';
import { buildTypeCPrompt } from './prompts/generate-type-c';
import { marked } from 'marked';
import type { GeneratedContent } from '@/types/article';

interface GenerateOptions {
  articleType: 'type_a' | 'type_b' | 'type_c';
  topic: string;
  rawContent: string;
  category: string;
  existingTopics?: string[];
}

export async function generateArticle(options: GenerateOptions): Promise<GeneratedContent> {
  const { articleType, topic, rawContent, category, existingTopics = [] } = options;
  const client = getAnthropicClient();

  let prompt: string;
  switch (articleType) {
    case 'type_a':
      prompt = buildTypeAPrompt(topic, rawContent, existingTopics);
      break;
    case 'type_b':
      prompt = buildTypeBPrompt(topic, rawContent, existingTopics);
      break;
    case 'type_c':
      prompt = buildTypeCPrompt(topic, rawContent, category);
      break;
  }

  const model = articleType === 'type_a' ? MODELS.quality : MODELS.fast;

  const response = await aiRateLimiter.execute(() =>
    client.messages.create({
      model,
      max_tokens: 4000,
      messages: [{ role: 'user', content: prompt }],
    }),
  );

  const text = response.content[0].type === 'text' ? response.content[0].text : '';

  try {
    const parsed = JSON.parse(text.trim());
    const contentMarkdown = parsed.contentMarkdown || '';
    const contentHtml = await marked(contentMarkdown);
    const wordCount = contentMarkdown.split(/\s+/).filter(Boolean).length;

    return {
      title: parsed.title || topic,
      contentMarkdown,
      contentHtml,
      faq: parsed.faq || [],
      suggestedInternalLinks: parsed.suggestedInternalLinks || [],
      wordCount,
    };
  } catch {
    console.error('[ContentGenerator] Failed to parse response:', text.slice(0, 200));
    throw new Error('Failed to parse AI content generation response');
  }
}
