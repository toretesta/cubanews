import { NextRequest, NextResponse } from 'next/server';
import { runCollection } from '@/lib/collector';

export async function POST(request: NextRequest) {
  // Verify cron secret
  const authHeader = request.headers.get('authorization');
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const result = await runCollection();
    return NextResponse.json({ success: true, result });
  } catch (error) {
    console.error('[Cron:Collect] Error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 },
    );
  }
}

// Also allow GET for Vercel Cron (sends GET requests)
export async function GET(request: NextRequest) {
  return POST(request);
}
