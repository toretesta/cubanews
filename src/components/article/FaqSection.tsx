import type { FaqItem } from '@/types/article';

interface FaqSectionProps {
  faq: FaqItem[];
  title?: string;
}

export function FaqSection({ faq, title = 'Domande frequenti' }: FaqSectionProps) {
  if (!faq || faq.length === 0) return null;

  return (
    <section className="mt-12 mb-8">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">{title}</h2>
      <div className="space-y-4">
        {faq.map((item, index) => (
          <details
            key={index}
            className="group border border-gray-200 rounded-lg"
          >
            <summary className="flex items-center justify-between p-4 cursor-pointer font-medium text-gray-900 hover:bg-gray-50">
              {item.question}
              <svg
                className="w-5 h-5 text-gray-500 transition-transform group-open:rotate-180"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </summary>
            <div className="px-4 pb-4 text-gray-700 leading-relaxed">
              {item.answer}
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}
