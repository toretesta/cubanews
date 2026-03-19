export function buildSeoPrompt(
  title: string,
  contentSnippet: string,
  locale: string,
): string {
  const languageMap: Record<string, string> = {
    it: 'italiano', en: 'inglese', es: 'spagnolo', fr: 'francese',
    pt: 'portoghese', de: 'tedesco', nl: 'olandese', tr: 'turco',
    ru: 'russo', zh: 'cinese', ja: 'giapponese',
  };

  const language = languageMap[locale] || 'italiano';

  return `Sei un esperto SEO specializzato in siti di viaggi. Genera i metadati SEO per questo articolo in ${language}.

TITOLO ARTICOLO: ${title}

CONTENUTO (inizio):
${contentSnippet.slice(0, 1000)}

LINGUA TARGET: ${locale} (${language})

Rispondi SOLO con un JSON valido (senza markdown, senza backtick):

{
  "metaTitle": "<max 60 caratteri, includi keyword principale>",
  "metaDescription": "<max 160 caratteri, includi call-to-action>",
  "primaryKeyword": "<keyword principale per questa lingua>",
  "secondaryKeywords": ["<keyword 2>", "<keyword 3>", "<keyword 4>"],
  "slug": "<slug-seo-friendly-in-${locale}>"
}

REGOLE:
- Lo slug deve essere in ${language}, tutto minuscolo, con trattini
- Il metaTitle deve essere diverso dal titolo dell'articolo
- La metaDescription deve invogliare al click
- Keywords devono riflettere l'intento di ricerca in ${language}`;
}
