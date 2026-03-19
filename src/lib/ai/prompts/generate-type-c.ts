export function buildTypeCPrompt(
  title: string,
  content: string,
  category: string,
): string {
  return `Sei un giornalista esperto di Cuba che scrive per cubaguida.com. Scrivi un riassunto notizia in ITALIANO.

NOTIZIA ORIGINALE:
Titolo: ${title}
Contenuto: ${content.slice(0, 2000)}
Categoria: ${category}

REGOLE:
- Massimo 300-500 parole
- NON riscrivere semplicemente la notizia
- Aggiungi CONTESTO: perché questa notizia è importante per chi viaggia a Cuba?
- Includi implicazioni pratiche per i viaggiatori
- Tono: informativo, non sensazionalista

STRUTTURA:
1. Titolo H1 informativo
2. Lead paragraph (chi, cosa, quando, dove)
3. Corpo: contesto e analisi (1-2 paragrafi)
4. "Cosa significa per i viaggiatori" (1 paragrafo)
5. FAQ (2 domande pertinenti)

Rispondi SOLO con un JSON valido (senza markdown, senza backtick):

{
  "title": "<titolo H1>",
  "contentMarkdown": "<articolo in markdown, 300-500 parole>",
  "faq": [
    {"question": "<domanda>", "answer": "<risposta>"},
    {"question": "<domanda>", "answer": "<risposta>"}
  ],
  "suggestedInternalLinks": ["<topic correlato 1>", "<topic correlato 2>"]
}`;
}
