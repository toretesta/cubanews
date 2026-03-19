import { NextRequest, NextResponse } from 'next/server';
import { runPublishing } from '@/lib/publisher';

export async function POST(request: NextRequest) {
  const authHeader = request.headers.get('authorization');
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const result = await runPublishing();

    // Trigger revalidation for published articles
    if (result.articleIds.length > 0 && process.env.NEXT_PUBLIC_SITE_URL) {
      for (const articleId of result.articleIds) {
        try {
          await fetch(`${process.env.NEXT_PUBLIC_SITE_URL}/api/webhooks/revalidate`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${process.env.REVALIDATION_SECRET}`,
            },
            body: JSON.stringify({ articleId }),
          });
        } catch {
          // Non-critical, ISR will catch up
        }
      }
    }

    return NextResponse.json({ success: true, result });
  } catch (error) {
    console.error('[Cron:Publish] Error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 },
    );
  }
}

export async function GET(request: NextRequest) {
  return POST(request);
}
