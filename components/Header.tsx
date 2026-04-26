import { Suspense } from 'react';
import SearchBar from './SearchBar';
import ThemeToggle from './ThemeToggle';

export default function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-gray-100 bg-white transition-colors dark:border-gray-800 dark:bg-gray-900">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
        <div className="flex shrink-0 items-center gap-2">
          <span className="inline-block h-3 w-3 rounded-full bg-orange-500" />
          <span className="text-lg font-semibold tracking-tight text-gray-900 dark:text-white">
            NaijaNews
          </span>
          <span className="hidden text-xs text-gray-400 sm:inline">Live feeds</span>
        </div>

        <div className="ml-auto flex items-center gap-3">
          <div className="hidden items-center gap-1.5 text-xs text-gray-400 sm:flex">
            <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-green-500" />
            Live
          </div>
          <Suspense>
            <SearchBar />
          </Suspense>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
