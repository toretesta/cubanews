interface ArticleBodyProps {
  contentHtml: string;
}

export function ArticleBody({ contentHtml }: ArticleBodyProps) {
  return (
    <div
      className="prose prose-lg max-w-none
        prose-headings:text-gray-900 prose-headings:font-bold
        prose-h2:text-2xl prose-h2:mt-8 prose-h2:mb-4
        prose-h3:text-xl prose-h3:mt-6 prose-h3:mb-3
        prose-p:text-gray-700 prose-p:leading-relaxed
        prose-a:text-emerald-600 prose-a:no-underline hover:prose-a:underline
        prose-li:text-gray-700
        prose-table:border-collapse prose-th:bg-gray-50 prose-th:p-3 prose-td:p-3 prose-td:border
        [&_.affiliate-block]:bg-emerald-50 [&_.affiliate-block]:border [&_.affiliate-block]:border-emerald-200 [&_.affiliate-block]:rounded-lg [&_.affiliate-block]:p-4 [&_.affiliate-block]:my-6 [&_.affiliate-block]:text-center
        [&_.affiliate-link]:bg-emerald-600 [&_.affiliate-link]:text-white [&_.affiliate-link]:px-6 [&_.affiliate-link]:py-2 [&_.affiliate-link]:rounded-lg [&_.affiliate-link]:no-underline [&_.affiliate-link]:inline-block [&_.affiliate-link]:font-medium
        [&_.cta-block]:bg-blue-50 [&_.cta-block]:border [&_.cta-block]:border-blue-200 [&_.cta-block]:rounded-lg [&_.cta-block]:p-6 [&_.cta-block]:my-8 [&_.cta-block]:text-center
        [&_.cta-button]:bg-blue-600 [&_.cta-button]:text-white [&_.cta-button]:px-6 [&_.cta-button]:py-3 [&_.cta-button]:rounded-lg [&_.cta-button]:no-underline [&_.cta-button]:inline-block [&_.cta-button]:font-medium [&_.cta-button]:mt-3"
      dangerouslySetInnerHTML={{ __html: contentHtml }}
    />
  );
}
