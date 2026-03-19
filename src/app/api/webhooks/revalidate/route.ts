import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { db } from '@/lib/db/client';
import { articleTranslations } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { getCategorySlug } from '@/lib/i18n/config';
import type { Category, Locale } from '@/lib/i18n/config';

export async function POST(request: NextRequest) {
  const authHeader = request.headers.get('authorization');
  if (authHeader !== `Bearer ${process.env.REVALIDATION_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { articleId } = await request.json();

    if (!articleId) {
      return NextResponse.json({ error: 'Missing articleId' }, { status: 400 });
    }

    // Get all translations for this article
    const translations = await db
      .select()
      .from(articleTranslations)
      .where(eq(articleTranslations.articleId, articleId));

    // Revalidate each locale path
    for (const translation of translations) {
      const locale = translation.locale as Locale;
      const slug = translation.slug;
      // We revalidate the article path broadly
      revalidatePath(`/${locale}`);
    }

    // Also revalidate the homepage for all locales
    revalidatePath('/');

    return NextResponse.json({
      success: true,
      revalidated: translations.length,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 },
    );
  }
}
