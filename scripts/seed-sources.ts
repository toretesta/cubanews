import { db } from '../src/lib/db/client';
import { sources } from '../src/lib/db/schema';
import { DEFAULT_SOURCES } from '../src/lib/collector/sources.config';

async function seedSources() {
  console.log('Seeding sources...');

  for (const source of DEFAULT_SOURCES) {
    await db.insert(sources).values({
      name: source.name,
      url: source.url,
      type: source.type,
      category: source.category,
      pollIntervalHours: source.pollIntervalHours,
    }).onConflictDoNothing();
  }

  console.log(`Seeded ${DEFAULT_SOURCES.length} sources.`);
}

seedSources().catch(console.error);
