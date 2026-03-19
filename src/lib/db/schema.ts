import {
  pgTable,
  uuid,
  varchar,
  text,
  boolean,
  integer,
  timestamp,
  jsonb,
  pgEnum,
  uniqueIndex,
  index,
  real,
} from 'drizzle-orm/pg-core';

// ── Enums ──────────────────────────────────────────────────────────

export const sourceTypeEnum = pgEnum('source_type', ['rss', 'api', 'scrape']);

export const rawItemStatusEnum = pgEnum('raw_item_status', [
  'new', 'classified', 'processed', 'rejected',
]);

export const articleTypeEnum = pgEnum('article_type', [
  'type_a', 'type_b', 'type_c',
]);

export const articleStatusEnum = pgEnum('article_status', [
  'draft', 'scheduled', 'published', 'archived',
]);

export const translationStatusEnum = pgEnum('translation_status', [
  'pending', 'generated', 'reviewed', 'published',
]);

export const affiliateLinkTypeEnum = pgEnum('affiliate_link_type', [
  'hotel', 'flight', 'tour', 'insurance', 'other',
]);

export const affiliatePlacementEnum = pgEnum('affiliate_placement', [
  'mid', 'end', 'both',
]);

export const jobTypeEnum = pgEnum('job_type', [
  'collect', 'classify', 'generate', 'translate', 'publish', 'refresh',
]);

export const jobStatusEnum = pgEnum('job_status', [
  'pending', 'running', 'completed', 'failed',
]);

export const publishActionEnum = pgEnum('publish_action', [
  'created', 'updated', 'refreshed', 'translated', 'unpublished',
]);

// ── Tables ─────────────────────────────────────────────────────────

export const sources = pgTable('sources', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  url: text('url').notNull(),
  type: sourceTypeEnum('type').notNull().default('rss'),
  category: varchar('category', { length: 100 }).notNull(),
  enabled: boolean('enabled').notNull().default(true),
  pollIntervalHours: integer('poll_interval_hours').notNull().default(3),
  lastPolledAt: timestamp('last_polled_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const rawItems = pgTable('raw_items', {
  id: uuid('id').defaultRandom().primaryKey(),
  sourceId: uuid('source_id').notNull().references(() => sources.id),
  externalId: varchar('external_id', { length: 500 }).notNull(),
  title: text('title').notNull(),
  content: text('content'),
  url: text('url'),
  publishedAt: timestamp('published_at', { withTimezone: true }),
  category: varchar('category', { length: 100 }),
  status: rawItemStatusEnum('status').notNull().default('new'),
  classification: jsonb('classification'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  uniqueIndex('raw_items_external_id_idx').on(table.externalId),
  index('raw_items_status_idx').on(table.status),
]);

export const articles = pgTable('articles', {
  id: uuid('id').defaultRandom().primaryKey(),
  type: articleTypeEnum('type').notNull(),
  category: varchar('category', { length: 100 }).notNull(),
  status: articleStatusEnum('status').notNull().default('draft'),
  primaryLocale: varchar('primary_locale', { length: 5 }).notNull().default('it'),
  publishAt: timestamp('publish_at', { withTimezone: true }),
  publishedAt: timestamp('published_at', { withTimezone: true }),
  refreshAfter: timestamp('refresh_after', { withTimezone: true }),
  lastRefreshedAt: timestamp('last_refreshed_at', { withTimezone: true }),
  sourceRawItemIds: uuid('source_raw_item_ids').array(),
  internalScore: integer('internal_score').default(50),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  index('articles_status_publish_at_idx').on(table.status, table.publishAt),
  index('articles_type_category_idx').on(table.type, table.category),
  index('articles_refresh_after_idx').on(table.refreshAfter),
]);

export const articleTranslations = pgTable('article_translations', {
  id: uuid('id').defaultRandom().primaryKey(),
  articleId: uuid('article_id').notNull().references(() => articles.id, { onDelete: 'cascade' }),
  locale: varchar('locale', { length: 5 }).notNull(),
  title: text('title').notNull(),
  slug: varchar('slug', { length: 500 }).notNull(),
  metaTitle: varchar('meta_title', { length: 70 }),
  metaDescription: varchar('meta_description', { length: 170 }),
  contentHtml: text('content_html'),
  contentMarkdown: text('content_markdown'),
  primaryKeyword: varchar('primary_keyword', { length: 200 }),
  secondaryKeywords: text('secondary_keywords').array(),
  faqJson: jsonb('faq_json'),
  affiliateLinksJson: jsonb('affiliate_links_json'),
  internalLinksJson: jsonb('internal_links_json'),
  wordCount: integer('word_count'),
  status: translationStatusEnum('status').notNull().default('pending'),
  version: integer('version').notNull().default(1),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  uniqueIndex('article_translations_article_locale_idx').on(table.articleId, table.locale),
  uniqueIndex('article_translations_locale_slug_idx').on(table.locale, table.slug),
  index('article_translations_locale_status_idx').on(table.locale, table.status),
]);

export const affiliateLinks = pgTable('affiliate_links', {
  id: uuid('id').defaultRandom().primaryKey(),
  provider: varchar('provider', { length: 100 }).notNull(),
  type: affiliateLinkTypeEnum('type').notNull(),
  urlTemplate: text('url_template').notNull(),
  displayTextJson: jsonb('display_text_json'),
  placement: affiliatePlacementEnum('placement').notNull().default('both'),
  enabled: boolean('enabled').notNull().default(true),
  priority: integer('priority').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const jobQueue = pgTable('job_queue', {
  id: uuid('id').defaultRandom().primaryKey(),
  type: jobTypeEnum('type').notNull(),
  payload: jsonb('payload'),
  status: jobStatusEnum('status').notNull().default('pending'),
  attempts: integer('attempts').notNull().default(0),
  maxAttempts: integer('max_attempts').notNull().default(3),
  error: text('error'),
  scheduledFor: timestamp('scheduled_for', { withTimezone: true }).notNull().defaultNow(),
  startedAt: timestamp('started_at', { withTimezone: true }),
  completedAt: timestamp('completed_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  index('job_queue_status_scheduled_idx').on(table.status, table.scheduledFor),
]);

export const contentRelationships = pgTable('content_relationships', {
  id: uuid('id').defaultRandom().primaryKey(),
  sourceArticleId: uuid('source_article_id').notNull().references(() => articles.id, { onDelete: 'cascade' }),
  targetArticleId: uuid('target_article_id').notNull().references(() => articles.id, { onDelete: 'cascade' }),
  relevanceScore: real('relevance_score'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  uniqueIndex('content_relationships_unique_idx').on(table.sourceArticleId, table.targetArticleId),
]);

export const publishLog = pgTable('publish_log', {
  id: uuid('id').defaultRandom().primaryKey(),
  articleId: uuid('article_id').notNull().references(() => articles.id, { onDelete: 'cascade' }),
  action: publishActionEnum('action').notNull(),
  locale: varchar('locale', { length: 5 }),
  details: jsonb('details'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

// ── Types ──────────────────────────────────────────────────────────

export type Source = typeof sources.$inferSelect;
export type NewSource = typeof sources.$inferInsert;
export type RawItem = typeof rawItems.$inferSelect;
export type NewRawItem = typeof rawItems.$inferInsert;
export type Article = typeof articles.$inferSelect;
export type NewArticle = typeof articles.$inferInsert;
export type ArticleTranslation = typeof articleTranslations.$inferSelect;
export type NewArticleTranslation = typeof articleTranslations.$inferInsert;
export type AffiliateLink = typeof affiliateLinks.$inferSelect;
export type JobQueueEntry = typeof jobQueue.$inferSelect;
