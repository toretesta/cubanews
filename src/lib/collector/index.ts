import { db } from '@/lib/db/client';
import { rawItems } from '@/lib/db/schema';
import { getEnabledSources, updateSourcePolledAt } from '@/lib/db/queries/sources';
import { fetchRssFeed } from './rss-parser';
import { generateExternalId, isDuplicate } from './deduplicator';

export interface CollectionResult {
  totalSources: number;
  totalItemsFetched: number;
  newItemsInserted: number;
  duplicatesSkipped: number;
  errors: string[];
}

export async function runCollection(): Promise<CollectionResult> {
  const result: CollectionResult = {
    totalSources: 0,
    totalItemsFetched: 0,
    newItemsInserted: 0,
    duplicatesSkipped: 0,
    errors: [],
  };

  const sources = await getEnabledSources();
  result.totalSources = sources.length;

  for (const source of sources) {
    try {
      const items = await fetchRssFeed(source);
      result.totalItemsFetched += items.length;

      for (const item of items) {
        if (!item.url && !item.title) continue;

        const externalId = generateExternalId(item.url || '', item.title);

        if (await isDuplicate(externalId)) {
          result.duplicatesSkipped++;
          continue;
        }

        await db.insert(rawItems).values({
          sourceId: source.id,
          externalId,
          title: item.title,
          content: item.content || null,
          url: item.url || null,
          publishedAt: item.publishedAt,
          category: item.category,
          status: 'new',
        });

        result.newItemsInserted++;
      }

      await updateSourcePolledAt(source.id);
    } catch (error) {
      const msg = `Error collecting from ${source.name}: ${error instanceof Error ? error.message : 'Unknown error'}`;
      console.error(msg);
      result.errors.push(msg);
    }
  }

  console.log(
    `[Collector] Sources: ${result.totalSources}, ` +
    `Fetched: ${result.totalItemsFetched}, ` +
    `New: ${result.newItemsInserted}, ` +
    `Dupes: ${result.duplicatesSkipped}, ` +
    `Errors: ${result.errors.length}`,
  );

  return result;
}
