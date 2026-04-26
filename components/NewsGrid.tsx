import Link from 'next/link';
import NewsCard from './NewsCard';
import { Article } from '@/lib/types';
import { Suspense } from 'react';
import SearchBar from './SearchBar';

interface Props {
  articles: Article[];
  hasMore: boolean;
  page: number;
  category: string;
  search: string;
}

export default function NewsGrid({ articles, hasMore, page, category, search }: Props) {
  if (!articles.length) {
    return (
      <div className="py-16 text-center text-sm text-gray-400 dark:text-gray-500">
        No articles found. Try a different category or search.
      </div>
    );
  }

  const nextParams = new URLSearchParams({
    category,
    search,
    page: String(page + 1),
  }).toString();

  return (
    <div>
           <div className="flex justify-end mb-4">
            <Suspense>
                    <SearchBar />
                  </Suspense>
            </div> 
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {articles.map((article) => (
          <NewsCard key={article.id} article={article} />
        ))}
      </div>

      {hasMore && (
        <div className="mt-8 text-center">
          <Link
            href={`/?${nextParams}`}
            className="inline-block rounded-lg border border-gray-200 px-6 py-2 text-sm text-gray-600 transition-all hover:border-orange-400 hover:text-orange-500 dark:border-gray-700 dark:text-gray-300"
          >
            Load more
          </Link>
        </div>
      )}
    </div>
  );
}
