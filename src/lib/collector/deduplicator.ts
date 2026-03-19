import { createHash } from 'crypto';
import { db } from '@/lib/db/client';
import { rawItems } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

export function generateExternalId(url: string, title: string): string {
  const input = `${url}|${title}`.toLowerCase().trim();
  return createHash('sha256').update(input).digest('hex');
}

export async function isDuplicate(externalId: string): Promise<boolean> {
  const existing = await db
    .select({ id: rawItems.id })
    .from(rawItems)
    .where(eq(rawItems.externalId, externalId))
    .limit(1);

  return existing.length > 0;
}
