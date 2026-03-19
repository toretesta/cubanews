import Parser from 'rss-parser';
import type { Source } from '@/lib/db/schema';

export interface ParsedItem {
  title: string;
  content: string;
  url: string;
  publishedAt: Date | null;
  category: string;
}

const parser = new Parser({
  timeout: 15000,
  headers: {
    'User-Agent': 'CubaGuida/1.0 (+https://cubaguida.com)',
  },
});

export async function fetchRssFeed(source: Source): Promise<ParsedItem[]> {
  try {
    const feed = await parser.parseURL(source.url);

    return (feed.items || []).map((item) => ({
      title: item.title?.trim() || 'Untitled',
      content: (item.contentSnippet || item.content || item.summary || '').trim(),
      url: item.link || '',
      publishedAt: item.pubDate ? new Date(item.pubDate) : null,
      category: source.category,
    }));
  } catch (error) {
    console.error(`[RSS] Failed to fetch ${source.name} (${source.url}):`, error);
    return [];
  }
}
