export interface Article {
  id: string;
  title: string;
  description: string;
  link: string;
  image: string | null;
  video: string | null;
  pubDate: string;
  source: string;
  category: string;
}

export interface NewsResponse {
  articles: Article[];
  total: number;
  page: number;
  hasMore: boolean;
}

export interface Feed {
  name: string;
  url: string;
  category: string;
}

export interface Category {
  key: string;
  label: string;
}
