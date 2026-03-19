import { db } from '../client';
import { jobQueue } from '../schema';
import { eq, and, lte } from 'drizzle-orm';

export async function enqueueJob(
  type: 'collect' | 'classify' | 'generate' | 'translate' | 'publish' | 'refresh',
  payload?: Record<string, unknown>,
  scheduledFor?: Date,
) {
  return db.insert(jobQueue).values({
    type,
    payload: payload ?? null,
    scheduledFor: scheduledFor ?? new Date(),
  }).returning();
}

export async function dequeueJob(type?: string) {
  const conditions = [
    eq(jobQueue.status, 'pending'),
    lte(jobQueue.scheduledFor, new Date()),
  ];
  if (type) {
    conditions.push(eq(jobQueue.type, type as typeof jobQueue.type.enumValues[number]));
  }

  const [job] = await db
    .select()
    .from(jobQueue)
    .where(and(...conditions))
    .limit(1);

  if (!job) return null;

  await db
    .update(jobQueue)
    .set({ status: 'running', startedAt: new Date(), attempts: job.attempts + 1 })
    .where(eq(jobQueue.id, job.id));

  return job;
}

export async function completeJob(jobId: string) {
  return db
    .update(jobQueue)
    .set({ status: 'completed', completedAt: new Date() })
    .where(eq(jobQueue.id, jobId));
}

export async function failJob(jobId: string, error: string) {
  return db
    .update(jobQueue)
    .set({ status: 'failed', error })
    .where(eq(jobQueue.id, jobId));
}
