import Link from 'next/link';

interface ArticleCardProps {
  title: string;
  description: string;
  slug: string;
  category: string;
  categorySlug: string;
  locale: string;
  publishedAt: Date | null;
  articleType: string;
}

export function ArticleCard({
  title,
  description,
  slug,
  category,
  categorySlug,
  locale,
  publishedAt,
  articleType,
}: ArticleCardProps) {
  const typeColors: Record<string, string> = {
    type_a: 'bg-amber-100 text-amber-800',
    type_b: 'bg-blue-100 text-blue-800',
    type_c: 'bg-gray-100 text-gray-800',
  };

  return (
    <article className="border border-gray-200 rounded-lg p-5 hover:shadow-md transition-shadow">
      <div className="flex items-center gap-2 mb-3">
        <span className={`text-xs font-medium px-2 py-0.5 rounded ${typeColors[articleType] || typeColors.type_c}`}>
          {category}
        </span>
        {publishedAt && (
          <time
            dateTime={publishedAt.toISOString()}
            className="text-xs text-gray-400"
          >
            {new Intl.DateTimeFormat(locale, {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            }).format(publishedAt)}
          </time>
        )}
      </div>

      <Link href={`/${locale}/${categorySlug}/${slug}`}>
        <h2 className="text-lg font-semibold text-gray-900 hover:text-emerald-600 transition-colors mb-2 line-clamp-2">
          {title}
        </h2>
      </Link>

      <p className="text-sm text-gray-600 line-clamp-3">
        {description}
      </p>

      <Link
        href={`/${locale}/${categorySlug}/${slug}`}
        className="text-sm text-emerald-600 font-medium mt-3 inline-block hover:underline"
      >
        Leggi di più →
      </Link>
    </article>
  );
}
