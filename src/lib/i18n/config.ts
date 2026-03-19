export const LOCALES = [
  'it', 'en', 'es', 'fr', 'pt', 'de', 'nl', 'tr', 'ru', 'zh', 'ja',
] as const;

export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = 'it';

export const LOCALE_NAMES: Record<Locale, string> = {
  it: 'Italiano',
  en: 'English',
  es: 'Español',
  fr: 'Français',
  pt: 'Português',
  de: 'Deutsch',
  nl: 'Nederlands',
  tr: 'Türkçe',
  ru: 'Русский',
  zh: '中文',
  ja: '日本語',
};

export const CATEGORY_SLUGS = {
  travel: {
    it: 'viaggi', en: 'travel', es: 'viajes', fr: 'voyages',
    pt: 'viagens', de: 'reisen', nl: 'reizen', tr: 'seyahat',
    ru: 'puteshestviya', zh: 'lvxing', ja: 'ryokou',
  },
  news: {
    it: 'notizie', en: 'news', es: 'noticias', fr: 'actualites',
    pt: 'noticias', de: 'nachrichten', nl: 'nieuws', tr: 'haberler',
    ru: 'novosti', zh: 'xinwen', ja: 'nyuusu',
  },
  guides: {
    it: 'guide', en: 'guides', es: 'guias', fr: 'guides',
    pt: 'guias', de: 'reisefuehrer', nl: 'gidsen', tr: 'rehberler',
    ru: 'gidy', zh: 'zhinan', ja: 'gaido',
  },
  costs: {
    it: 'costi', en: 'costs', es: 'costos', fr: 'couts',
    pt: 'custos', de: 'kosten', nl: 'kosten', tr: 'maliyetler',
    ru: 'raskhody', zh: 'feiyong', ja: 'hiyou',
  },
  safety: {
    it: 'sicurezza', en: 'safety', es: 'seguridad', fr: 'securite',
    pt: 'seguranca', de: 'sicherheit', nl: 'veiligheid', tr: 'guvenlik',
    ru: 'bezopasnost', zh: 'anquan', ja: 'anzen',
  },
} as const;

export type Category = keyof typeof CATEGORY_SLUGS;

export const CATEGORIES: Category[] = ['travel', 'news', 'guides', 'costs', 'safety'];

export function getCategoryBySlug(slug: string, locale: Locale): Category | undefined {
  for (const [category, slugs] of Object.entries(CATEGORY_SLUGS)) {
    if (slugs[locale] === slug) return category as Category;
  }
  return undefined;
}

export function getCategorySlug(category: Category, locale: Locale): string {
  return CATEGORY_SLUGS[category][locale];
}
