export function buildTypeBPrompt(
  topic: string,
  rawContent: string,
  existingTopics: string[],
): string {
  return `Sei un esperto di viaggi a Cuba che scrive per cubaguida.com. Scrivi un articolo informativo SEO in ITALIANO.

ARGOMENTO: ${topic}

DATI DI RIFERIMENTO:
${rawContent.slice(0, 3000)}

ARTICOLI GIÀ ESISTENTI (evita sovrapposizioni):
${existingTopics.join(', ') || 'Nessuno'}

REGOLE:
- Contenuto educativo e pratico
- Rispondi a domande reali dei viaggiatori
- Usa dati aggiornati e specifici
- NON fare semplice riscrittura delle fonti

STRUTTURA:
1. Titolo H1 che risponde a una domanda reale
2. Risposta diretta nelle prime righe (featured snippet friendly)
3. Sezioni H2 approfondite con dettagli pratici
4. Box informativi con dati chiave
5. Sezione FAQ (3-5 domande)
6. Conclusione pratica

Rispondi SOLO con un JSON valido (senza markdown, senza backtick):

{
  "title": "<titolo H1>",
  "contentMarkdown": "<articolo completo in markdown>",
  "faq": [
    {"question": "<domanda>", "answer": "<risposta>"},
    {"question": "<domanda>", "answer": "<risposta>"},
    {"question": "<domanda>", "answer": "<risposta>"}
  ],
  "suggestedInternalLinks": ["<topic correlato 1>", "<topic correlato 2>"]
}`;
}
