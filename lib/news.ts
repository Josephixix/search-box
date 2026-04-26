import Parser from 'rss-parser';
import { Article, FEEDS, Feed, guessCategory } from '@/lib/feeds';
import { NewsResponse } from '@/lib/types';

type RSS2JSONItem = {
  guid?: string;
  link?: string;
  title?: string;
  description?: string;
  content?: string;
  thumbnail?: string;
  pubDate?: string;
  enclosure?: { link?: string; type?: string };
};

type RSS2JSONResponse = {
  status: string;
  items?: RSS2JSONItem[];
};

type CustomItem = {
  title?: string;
  link?: string;
  guid?: string;
  pubDate?: string;
  isoDate?: string;
  contentSnippet?: string;
  content?: string;
  summary?: string;
  enclosure?: { url?: string; type?: string };
  'media:content'?: { $?: { url?: string; type?: string } };
  'media:thumbnail'?: { $?: { url?: string } };
};

export interface NewsQuery {
  category?: string;
  search?: string;
  page?: string;
}

const parser = new Parser<Record<string, unknown>, CustomItem>({
  timeout: 10000,
  customFields: {
    item: [
      ['media:content', 'media:content'],
      ['media:thumbnail', 'media:thumbnail'],
      ['enclosure', 'enclosure'],
    ],
  },
});

function stripHtml(value: string) {
  return value.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

function normalizeMediaUrl(url?: string | null): string | null {
  if (!url) {
    return null;
  }

  if (url.startsWith('//')) {
    return `https:${url}`;
  }

  return url;
}

function buildFallbackImage(articleTitle: string, source: string, category: string) {
  const seed = encodeURIComponent(`${source}-${category}-${articleTitle}`.toLowerCase());
  return `https://picsum.photos/seed/${seed}/960/540`;
}

function findMediaInHtml(html: string) {
  const imageMatch =
    html.match(/<img[^>]+src=["']([^"' >]+)["']/i) ||
    html.match(/https?:\/\/[^"' )]+\.(?:jpg|jpeg|png|webp|gif)/i);
  const videoMatch =
    html.match(/<video[^>]+src=["']([^"' >]+)["']/i) ||
    html.match(/<source[^>]+src=["']([^"' >]+)["'][^>]*type=["']video\//i) ||
    html.match(/https?:\/\/[^"' )]+\.(?:mp4|webm|ogg|m3u8)/i);

  return {
    image: normalizeMediaUrl(imageMatch?.[1] || imageMatch?.[0] || null),
    video: normalizeMediaUrl(videoMatch?.[1] || videoMatch?.[0] || null),
  };
}

function toArticle(
  feed: Feed,
  item: {
    guid?: string;
    link?: string;
    title?: string;
    pubDate?: string;
    isoDate?: string;
    description?: string;
    content?: string;
    contentSnippet?: string;
    summary?: string;
    thumbnail?: string;
    enclosure?: { url?: string; link?: string; type?: string };
    mediaContent?: { url?: string; type?: string };
    mediaThumbnail?: { url?: string };
  },
  index: number
): Article {
  const htmlContent = item.content || item.description || '';
  const mediaFromHtml = findMediaInHtml(htmlContent);
  const enclosureUrl = normalizeMediaUrl(item.enclosure?.url || item.enclosure?.link || null);
  const mediaContentUrl = normalizeMediaUrl(item.mediaContent?.url || null);
  const mediaThumbnailUrl = normalizeMediaUrl(item.mediaThumbnail?.url || null);
  const thumbnailUrl = normalizeMediaUrl(item.thumbnail || null);
  const mediaType = item.mediaContent?.type || item.enclosure?.type || '';

  const video =
    mediaType.startsWith('video/')
      ? mediaContentUrl || enclosureUrl || mediaFromHtml.video
      : mediaFromHtml.video;
  const image =
    mediaType.startsWith('image/')
      ? mediaContentUrl || mediaThumbnailUrl || thumbnailUrl || mediaFromHtml.image
      : mediaThumbnailUrl || thumbnailUrl || mediaFromHtml.image || (!video ? mediaContentUrl || enclosureUrl : null);

  const description = stripHtml(
    item.contentSnippet || item.summary || item.description || item.content || ''
  ).slice(0, 200);

  const fallbackImage = buildFallbackImage(item.title?.trim() || '', feed.name, feed.category);

  return {
    id: item.guid || item.link || `${feed.name}-${index}`,
    title: item.title?.trim() || '',
    description,
    link: item.link || '#',
    image: image || fallbackImage,
    video,
    pubDate: item.pubDate || item.isoDate || '',
    source: feed.name,
    category: guessCategory(item.title || '', description, feed.category),
  };
}

async function parseFeedXml(feed: Feed): Promise<Article[]> {
  const response = await fetch(feed.url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124 Safari/537.36',
      Accept: 'application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.8',
      'Accept-Language': 'en-US,en;q=0.9',
      Referer: 'https://www.google.com/',
    },
    next: { revalidate: 900 },
  });

  if (!response.ok) {
    throw new Error(`Status code ${response.status}`);
  }

  const xml = await response.text();
  const data = await parser.parseString(xml);

  return (data.items || [])
    .filter((item) => item.title && item.link)
    .map((item, index) =>
      toArticle(
        feed,
        {
          guid: item.guid,
          link: item.link,
          title: item.title,
          pubDate: item.pubDate,
          isoDate: item.isoDate,
          contentSnippet: item.contentSnippet,
          content: item.content,
          summary: item.summary,
          enclosure: item.enclosure,
          mediaContent: item['media:content']?.$,
          mediaThumbnail: item['media:thumbnail']?.$,
        },
        index
      )
    );
}

async function parseFeedViaRss2Json(feed: Feed): Promise<Article[]> {
  const response = await fetch(
    `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(feed.url)}&count=20`,
    { next: { revalidate: 900 } }
  );

  if (!response.ok) {
    throw new Error(`rss2json status ${response.status}`);
  }

  const data = (await response.json()) as RSS2JSONResponse;
  if (data.status !== 'ok' || !data.items) {
    throw new Error('rss2json returned no items');
  }

  return data.items
    .filter((item) => item.title && item.link)
    .map((item, index) =>
      toArticle(
        feed,
        {
          guid: item.guid,
          link: item.link,
          title: item.title,
          pubDate: item.pubDate,
          description: item.description,
          content: item.content,
          thumbnail: item.thumbnail,
          enclosure: item.enclosure,
        },
        index
      )
    );
}

async function fetchFeed(feed: Feed): Promise<Article[]> {
  try {
    return await parseFeedXml(feed);
  } catch (error) {
    const message = (error as Error).message;

    try {
      return await parseFeedViaRss2Json(feed);
    } catch (fallbackError) {
      const fallbackMessage = (fallbackError as Error).message;
      const combined = `${message}; fallback failed: ${fallbackMessage}`;

      if (
        combined.includes('Feed not recognized as RSS 1 or 2.') ||
        combined.includes('rss2json status 422') ||
        combined.includes('Status code 403')
      ) {
        return [];
      }

      console.error(`Failed: ${feed.name}`, combined);
      return [];
    }
  }
}

export async function getNewsResponse(query: NewsQuery): Promise<NewsResponse> {
  const category = query.category || 'all';
  const search = query.search || '';
  const page = Number.parseInt(query.page || '1', 10) || 1;
  const limit = 12;

  const results = await Promise.allSettled(FEEDS.map(fetchFeed));

  let articles = results
    .filter((result): result is PromiseFulfilledResult<Article[]> => result.status === 'fulfilled')
    .flatMap((result) => result.value)
    .filter((article) => article.title && article.link);

  const seen = new Set<string>();
  articles = articles.filter((article) => {
    const key = article.title.toLowerCase().slice(0, 60);
    if (seen.has(key)) {
      return false;
    }

    seen.add(key);
    return true;
  });

  articles.sort((a, b) => new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime());

  if (category !== 'all') {
    articles = articles.filter((article) => article.category === category);
  }

  if (search) {
    const q = search.toLowerCase();
    articles = articles.filter(
      (article) =>
        article.title.toLowerCase().includes(q) || article.description.toLowerCase().includes(q)
    );
  }

  const total = articles.length;

  return {
    articles: articles.slice((page - 1) * limit, page * limit),
    total,
    page,
    hasMore: page * limit < total,
  };
}
