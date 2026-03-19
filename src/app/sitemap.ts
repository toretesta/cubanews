import type { MetadataRoute } from 'next';
import { getAllPublishedSlugs } from '@/lib/db/queries/articles';
import { getCategorySlug, LOCALES, CATEGORIES, type Locale, type Category } from '@/lib/i18n/config';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://cubaguida.com';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [];

  // Homepage per locale
  for (const locale of LOCALES) {
    entries.push({
      url: `${SITE_URL}/${locale}`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1.0,
    });
  }

  // Category pages
  for (const locale of LOCALES) {
    for (const category of CATEGORIES) {
      entries.push({
        url: `${SITE_URL}/${locale}/${getCategorySlug(category, locale)}`,
        lastModified: new Date(),
        changeFrequency: 'daily',
        priority: 0.8,
      });
    }
  }

  // Article pages
  try {
    const slugs = await getAllPublishedSlugs();
    for (const item of slugs) {
      const catSlug = getCategorySlug(item.category as Category, item.locale as Locale);
      entries.push({
        url: `${SITE_URL}/${item.locale}/${catSlug}/${item.slug}`,
        lastModified: new Date(),
        changeFrequency: 'weekly',
        priority: 0.7,
      });
    }
  } catch {
    // DB not ready
  }

  return entries;
}
