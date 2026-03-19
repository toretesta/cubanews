export function buildClassificationPrompt(title: string, content: string): string {
  return `Sei un analista di contenuti per un sito web di viaggi e guida su Cuba (cubaguida.com).

Analizza questo elemento e classificalo per capire se è rilevante per viaggiatori e persone interessate a Cuba.

TITOLO: ${title}

CONTENUTO:
${content.slice(0, 2000)}

Rispondi SOLO con un JSON valido (senza markdown, senza backtick):

{
  "relevance": <numero da 1 a 10, dove 10 = estremamente rilevante per chi viaggia a Cuba>,
  "type": "<'news' | 'insight' | 'guide_update' | 'irrelevant'>",
  "suggestedArticleType": "<'type_a' | 'type_b' | 'type_c' | null>",
  "topics": ["<topic1>", "<topic2>"],
  "reasoning": "<breve spiegazione in italiano>"
}

Criteri:
- type_a (Money Article): se riguarda costi, hotel, voli, tour, dove dormire/mangiare
- type_b (Info SEO): se riguarda visti, documenti, quando andare, sicurezza, clima
- type_c (News): se è una notizia attuale rilevante per viaggiatori
- irrelevant: se non ha relazione con Cuba o non interessa ai viaggiatori

Rispondi SOLO con il JSON.`;
}
