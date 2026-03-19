export interface FaqItem {
  question: string;
  answer: string;
}

export interface InternalLink {
  anchor: string;
  targetArticleId: string;
  url: string;
}

export interface AffiliateInsert {
  provider: string;
  type: 'hotel' | 'flight' | 'tour' | 'insurance';
  url: string;
  displayText: string;
  placement: 'mid' | 'end';
}

export interface ClassificationResult {
  relevance: number;
  type: 'news' | 'insight' | 'guide_update' | 'irrelevant';
  suggestedArticleType: 'type_a' | 'type_b' | 'type_c' | null;
  topics: string[];
  reasoning: string;
}

export interface GeneratedContent {
  title: string;
  contentMarkdown: string;
  contentHtml: string;
  faq: FaqItem[];
  suggestedInternalLinks: string[];
  wordCount: number;
}

export interface SeoData {
  metaTitle: string;
  metaDescription: string;
  primaryKeyword: string;
  secondaryKeywords: string[];
  slug: string;
}
