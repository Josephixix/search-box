import { Suspense } from 'react';
import Header from '@/components/Header';
import Tabs from '@/components/Tabs';
import NewsGrid from '@/components/NewsGrid';
import { getNewsResponse, NewsQuery } from '@/lib/news';

export const dynamic = 'force-dynamic';

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<NewsQuery>;
}) {
  const resolvedSearchParams = await searchParams;
  const { articles, total, hasMore, page } = await getNewsResponse(resolvedSearchParams);
  const category = resolvedSearchParams.category || 'all';
  const search = resolvedSearchParams.search || '';

  return (
    <div className="min-h-screen bg-gray-50 transition-colors dark:bg-gray-950">
      <Header />

      <main className="mx-auto max-w-6xl space-y-5 px-4 py-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <Suspense>
            <Tabs />
          </Suspense>
        </div>

        <p className="text-xs text-gray-400 dark:text-gray-500">{total} articles found</p>

        <NewsGrid
          articles={articles}
          hasMore={hasMore}
          page={page}
          category={category}
          search={search}
        />
      </main>
    </div>
  );
}
