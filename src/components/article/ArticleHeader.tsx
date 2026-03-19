import { useTranslations } from 'next-intl';

interface ArticleHeaderProps {
  title: string;
  category: string;
  publishedAt: Date | null;
  updatedAt: Date | null;
  locale: string;
  wordCount: number | null;
}

export function ArticleHeader({
  title,
  category,
  publishedAt,
  updatedAt,
  locale,
  wordCount,
}: ArticleHeaderProps) {
  const readingTime = wordCount ? Math.ceil(wordCount / 200) : null;

  const formatDate = (date: Date | null) => {
    if (!date) return '';
    return new Intl.DateTimeFormat(locale, {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(date);
  };

  return (
    <header className="mb-8">
      <div className="flex items-center gap-2 text-sm text-gray-500 mb-3">
        <span className="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded text-xs font-medium uppercase">
          {category}
        </span>
        {readingTime && (
          <span>{readingTime} min</span>
        )}
      </div>

      <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4 leading-tight">
        {title}
      </h1>

      <div className="flex items-center gap-4 text-sm text-gray-500">
        {publishedAt && (
          <time dateTime={publishedAt.toISOString()}>
            {formatDate(publishedAt)}
          </time>
        )}
        {updatedAt && updatedAt > (publishedAt || new Date(0)) && (
          <span className="italic">
            Aggiornato: {formatDate(updatedAt)}
          </span>
        )}
      </div>
    </header>
  );
}
