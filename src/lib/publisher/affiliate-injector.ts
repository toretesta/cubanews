import { db } from '@/lib/db/client';
import { affiliateLinks } from '@/lib/db/schema';
import { eq, and } from 'drizzle-orm';

interface AffiliateBlock {
  provider: string;
  type: string;
  url: string;
  displayText: string;
}

export async function injectAffiliateLinks(
  html: string,
  category: string,
  locale: string,
): Promise<{ html: string; injectedLinks: AffiliateBlock[] }> {
  const links = await db
    .select()
    .from(affiliateLinks)
    .where(eq(affiliateLinks.enabled, true));

  if (links.length === 0) {
    // Replace placeholders with empty strings if no affiliates configured
    return {
      html: html
        .replace(/\{\{AFFILIATE_HOTEL\}\}/g, '')
        .replace(/\{\{AFFILIATE_FLIGHT\}\}/g, '')
        .replace(/\{\{AFFILIATE_TOUR\}\}/g, '')
        .replace(/\{\{AFFILIATE_INSURANCE\}\}/g, ''),
      injectedLinks: [],
    };
  }

  const injectedLinks: AffiliateBlock[] = [];
  let processedHtml = html;

  const placeholderMap: Record<string, string> = {
    '{{AFFILIATE_HOTEL}}': 'hotel',
    '{{AFFILIATE_FLIGHT}}': 'flight',
    '{{AFFILIATE_TOUR}}': 'tour',
    '{{AFFILIATE_INSURANCE}}': 'insurance',
  };

  for (const [placeholder, type] of Object.entries(placeholderMap)) {
    const matchingLink = links.find(
      (l) => l.type === type && (l.placement === 'both' || l.placement === 'mid'),
    );

    if (matchingLink && processedHtml.includes(placeholder)) {
      const displayTexts = (matchingLink.displayTextJson || {}) as Record<string, string>;
      const displayText = displayTexts[locale] || displayTexts['it'] || matchingLink.provider;
      const url = matchingLink.urlTemplate.replace('{destination}', 'cuba');

      const affiliateHtml = `<div class="affiliate-block" data-provider="${matchingLink.provider}">
        <a href="${url}" target="_blank" rel="noopener sponsored" class="affiliate-link">
          ${displayText}
        </a>
      </div>`;

      processedHtml = processedHtml.replace(placeholder, affiliateHtml);
      injectedLinks.push({
        provider: matchingLink.provider,
        type,
        url,
        displayText,
      });
    } else {
      processedHtml = processedHtml.replace(new RegExp(placeholder.replace(/[{}]/g, '\\$&'), 'g'), '');
    }
  }

  return { html: processedHtml, injectedLinks };
}
