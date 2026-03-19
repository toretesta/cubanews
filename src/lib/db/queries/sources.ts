import { db } from '../client';
import { sources } from '../schema';
import { eq } from 'drizzle-orm';

export async function getEnabledSources() {
  return db.select().from(sources).where(eq(sources.enabled, true));
}

export async function updateSourcePolledAt(sourceId: string) {
  return db
    .update(sources)
    .set({ lastPolledAt: new Date() })
    .where(eq(sources.id, sourceId));
}
