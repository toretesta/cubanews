export function buildTypeAPrompt(
  topic: string,
  rawContent: string,
  existingTopics: string[],
): string {
  return `Sei un esperto di viaggi a Cuba che scrive per cubaguida.com. Scrivi un articolo "Money Article" in ITALIANO.

ARGOMENTO: ${topic}

DATI DI RIFERIMENTO:
${rawContent.slice(0, 3000)}

ARTICOLI GIÀ ESISTENTI SUL SITO (evita sovrapposizioni):
${existingTopics.join(', ') || 'Nessuno'}

REGOLE FONDAMENTALI:
- NON riscrivere semplicemente le fonti
- Aggiungi valore pratico: prezzi reali, confronti, consigli da esperto
- Scrivi come se fossi un travel blogger esperto che è stato a Cuba molte volte
- Includi esempi concreti con cifre e luoghi specifici

STRUTTURA RICHIESTA:
1. Titolo H1 accattivante e SEO-friendly
2. Introduzione (2-3 frasi che catturano l'attenzione)
3. Sezioni H2 con contenuto pratico:
   - Includi tabelle di confronto prezzi dove appropriato
   - Inserisci consigli pratici in punti elenco
   - Menziona luoghi specifici (nomi hotel, ristoranti, zone)
4. Sezione "Consigli pratici" con bullet points
5. Conclusione con call-to-action

PLACEHOLDER AFFILIAZIONE:
Inserisci questi placeholder dove appropriato:
- {{AFFILIATE_HOTEL}} per link hotel
- {{AFFILIATE_FLIGHT}} per link voli
- {{AFFILIATE_TOUR}} per link tour
- {{AFFILIATE_INSURANCE}} per link assicurazione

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
