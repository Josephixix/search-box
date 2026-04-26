'use client';
import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback } from 'react';

export default function SearchBar() {
  const router = useRouter();
  const params = useSearchParams();

  const handleSearch = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    const current = new URLSearchParams(Array.from(params.entries()));
    if (val) current.set('search', val);
    else current.delete('search');
    current.delete('page');
    router.push(`/?${current.toString()}`);
  }, [params, router]);

  return (
    <input
      type="text"
      placeholder="Search headlines..."
      defaultValue={params.get('search') || ''}
      onChange={handleSearch}
      className="w-40 sm:w-56 px-3 py-1.5 text-sm border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:border-orange-400 transition-colors"
    />
  );
}