'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { Article } from '@/lib/types';

function timeAgo(dateStr: string): string {
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return '';
  const mins = Math.floor((Date.now() - d.getTime()) / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function NewsCard({ article }: { article: Article }) {
  const [imageVisible, setImageVisible] = useState(Boolean(article.image));
  const [videoVisible, setVideoVisible] = useState(Boolean(article.video));

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-gray-100 bg-white transition-all hover:border-orange-300 dark:border-gray-700 dark:bg-gray-800 dark:hover:border-orange-500">
      {article.video && videoVisible ? (
        <div className="relative h-44 w-full overflow-hidden bg-black">
          <video
            src={article.video}
            poster={article.image || undefined}
            controls
            muted
            playsInline
            className="h-full w-full object-cover"
            onError={() => setVideoVisible(false)}
          />
        </div>
      ) : article.image && imageVisible ? (
        <div className="relative h-44 w-full overflow-hidden bg-gray-50 dark:bg-gray-700">
          <Image
            src={article.image}
            alt={article.title}
            fill
            unoptimized
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover"
            onError={() => setImageVisible(false)}
          />
        </div>
      ) : (
        <div className="flex h-44 w-full items-center justify-center bg-gray-50 text-sm font-medium tracking-[0.2em] text-gray-400 dark:bg-gray-700 dark:text-gray-500">
          NEWS
        </div>
      )}

      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-500 dark:bg-gray-700 dark:text-gray-400">
            {article.source}
          </span>
          <span className="text-xs text-gray-400 dark:text-gray-500">{timeAgo(article.pubDate)}</span>
        </div>

        <Link
          href={article.link}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm font-semibold leading-snug text-gray-900 transition-colors hover:text-orange-600 dark:text-white dark:hover:text-orange-400"
        >
          {article.title}
        </Link>

        <p className="line-clamp-2 text-xs leading-relaxed text-gray-500 dark:text-gray-400">
          {article.description}
        </p>

        <Link
          href={article.link}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-auto pt-2 text-xs text-orange-500"
        >
          Read more -&gt;
        </Link>
      </div>
    </article>
  );
}
