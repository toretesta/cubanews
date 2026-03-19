const CTA_TEMPLATES: Record<string, Record<string, { heading: string; text: string; button: string }>> = {
  type_a: {
    it: {
      heading: 'Pianifica il tuo viaggio a Cuba',
      text: 'Scarica la nostra guida gratuita con tutti i consigli pratici per organizzare il tuo viaggio.',
      button: 'Scarica la guida gratuita',
    },
    en: {
      heading: 'Plan your trip to Cuba',
      text: 'Download our free guide with all the practical tips to organize your trip.',
      button: 'Download free guide',
    },
    es: {
      heading: 'Planifica tu viaje a Cuba',
      text: 'Descarga nuestra guía gratuita con todos los consejos prácticos para organizar tu viaje.',
      button: 'Descarga la guía gratuita',
    },
  },
  type_b: {
    it: {
      heading: 'Vuoi saperne di più?',
      text: 'Ricevi il nostro itinerario PDF completo per Cuba, aggiornato ogni mese.',
      button: 'Ottieni l\'itinerario PDF',
    },
    en: {
      heading: 'Want to know more?',
      text: 'Get our complete PDF itinerary for Cuba, updated monthly.',
      button: 'Get PDF itinerary',
    },
    es: {
      heading: '¿Quieres saber más?',
      text: 'Recibe nuestro itinerario PDF completo para Cuba, actualizado cada mes.',
      button: 'Obtén el itinerario PDF',
    },
  },
};

export function injectCta(
  html: string,
  articleType: string,
  locale: string,
): string {
  const templates = CTA_TEMPLATES[articleType] || CTA_TEMPLATES['type_b'];
  const cta = templates?.[locale] || templates?.['it'] || templates?.['en'];

  if (!cta) return html;

  const ctaHtml = `
<div class="cta-block">
  <h3>${cta.heading}</h3>
  <p>${cta.text}</p>
  <a href="#newsletter" class="cta-button">${cta.button}</a>
</div>`;

  // Insert before the last closing tag or at the end
  const lastH2Index = html.lastIndexOf('</h2>');
  if (lastH2Index === -1) {
    return html + ctaHtml;
  }

  // Find the section boundary before the last H2
  const sectionBefore = html.lastIndexOf('<h2', lastH2Index - 1);
  if (sectionBefore > 0) {
    return html.slice(0, sectionBefore) + ctaHtml + html.slice(sectionBefore);
  }

  return html + ctaHtml;
}
