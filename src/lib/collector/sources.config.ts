export interface SourceConfig {
  name: string;
  url: string;
  type: 'rss' | 'api' | 'scrape';
  category: string;
  pollIntervalHours: number;
}

export const DEFAULT_SOURCES: SourceConfig[] = [
  // ── Cuban News (Spanish) ────────────────────────────
  {
    name: 'OnCuba News',
    url: 'https://oncubanews.com/feed/',
    type: 'rss',
    category: 'news',
    pollIntervalHours: 3,
  },
  {
    name: 'CubaDebate',
    url: 'http://www.cubadebate.cu/feed/',
    type: 'rss',
    category: 'news',
    pollIntervalHours: 3,
  },
  {
    name: '14ymedio',
    url: 'https://www.14ymedio.com/rss/',
    type: 'rss',
    category: 'news',
    pollIntervalHours: 3,
  },
  {
    name: 'Diario de Cuba',
    url: 'https://diariodecuba.com/rss.xml',
    type: 'rss',
    category: 'news',
    pollIntervalHours: 3,
  },

  // ── Travel & Tourism ────────────────────────────────
  {
    name: 'Lonely Planet Cuba',
    url: 'https://www.lonelyplanet.com/cuba/rss',
    type: 'rss',
    category: 'travel',
    pollIntervalHours: 6,
  },
  {
    name: 'Cuba Travel Network',
    url: 'https://www.cubatravelnetwork.com/blog/feed',
    type: 'rss',
    category: 'travel',
    pollIntervalHours: 6,
  },

  // ── Economy & Policy ────────────────────────────────
  {
    name: 'Reuters Latin America',
    url: 'https://www.reuters.com/arc/outboundfeeds/rss/category/latin-america/',
    type: 'rss',
    category: 'news',
    pollIntervalHours: 3,
  },

  // ── General Caribbean Travel ────────────────────────
  {
    name: 'Caribbean Journal',
    url: 'https://www.caribjournal.com/feed/',
    type: 'rss',
    category: 'travel',
    pollIntervalHours: 6,
  },
  {
    name: 'Travel Weekly Caribbean',
    url: 'https://www.travelweekly.com/rss/caribbean',
    type: 'rss',
    category: 'travel',
    pollIntervalHours: 6,
  },
];
