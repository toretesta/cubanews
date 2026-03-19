export function buildTranslationPrompt(
  contentMarkdown: string,
  faqJson: string,
  sourceLocale: string,
  targetLocale: string,
): string {
  const languageMap: Record<string, string> = {
    it: 'italiano', en: 'inglese', es: 'spagnolo', fr: 'francese',
    pt: 'portoghese', de: 'tedesco', nl: 'olandese', tr: 'turco',
    ru: 'russo', zh: 'cinese', ja: 'giapponese',
  };

  const sourceLang = languageMap[sourceLocale] || 'italiano';
  const targetLang = languageMap[targetLocale] || 'inglese';

  return `Sei un traduttore professionale e scrittore di viaggi. Adatta questo articolo da ${sourceLang} a ${targetLang}.

IMPORTANTE: Questa NON è una traduzione letterale. Devi:
- Adattare riferimenti culturali per lettori ${targetLang}
- Usare keyword SEO appropriate per ${targetLang}
- Mantenere la stessa struttura (H1, H2, paragrafi, punti elenco)
- Mantenere i placeholder affiliazione ({{AFFILIATE_*}}) invariati
- Adattare esempi (es. confronti valuta appropriati per il pubblico ${targetLang})
- Mantenere lo stesso tono esperto e pratico

ARTICOLO ORIGINALE (${sourceLang}):
${contentMarkdown}

FAQ ORIGINALI:
${faqJson}

Rispondi SOLO con un JSON valido (senza markdown, senza backtick):

{
  "title": "<titolo tradotto/adattato>",
  "contentMarkdown": "<articolo completo adattato in ${targetLang}>",
  "faq": [
    {"question": "<domanda in ${targetLang}>", "answer": "<risposta in ${targetLang}>"}
  ]
}`;
}
