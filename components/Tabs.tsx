'use client';
import { useRouter, useSearchParams } from 'next/navigation';
import { CATEGORIES } from '@/lib/feeds';
import { Suspense } from 'react';
import SearchBar from './SearchBar';

export default function Tabs() {
  const router     = useRouter();
  const params     = useSearchParams();
  const active     = params.get('category') || 'all';

  function setCategory(cat: string) {
    const current = new URLSearchParams(Array.from(params.entries()));
    current.set('category', cat);
    current.delete('page');
    router.push(`/?${current.toString()}`);
  }

    return (
                
    <div className="flex gap-2 flex-wrap">


      {CATEGORIES.map(cat => (
        <button
          key={cat.key}
          onClick={() => setCategory(cat.key)}
          className={`px-4 py-1.5 rounded-full text-sm border transition-all ${
            active === cat.key
              ? 'bg-orange-500 text-white border-orange-500'
              : 'bg-white dark:bg-gray-800 text-gray-500 dark:text-gray-400 border-gray-200 dark:border-gray-700 hover:border-orange-400 hover:text-orange-500'
          }`}
        >
          {cat.label}
        </button>
      ))}
    </div>
  );
}