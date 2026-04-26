export interface Feed {
  name: string;
  url: string;
  category: Category;
}

export interface Article {
  id: string;
  title: string;
  description: string;
  link: string;
  image: string | null;
  video: string | null;
  pubDate: string;
  source: string;
  category: Category;
}

export type Category = 'all' | 'nigeria' | 'politics' | 'business' | 'world' | 'tech';

export const FEEDS: Feed[] = [
  { name: 'Punch',         url: 'https://punchng.com/feed/',                  category: 'nigeria'  },
  { name: 'Vanguard',      url: 'https://www.vanguardngr.com/feed/',          category: 'nigeria'  },
  { name: 'Channels TV',   url: 'https://www.channelstv.com/feed/',           category: 'nigeria'  },
  { name: 'Premium Times', url: 'https://www.premiumtimesng.com/feed/',       category: 'politics' },
  { name: 'Guardian NG',   url: 'https://guardian.ng/feed/',                  category: 'nigeria'  },
  { name: 'Daily Trust',   url: 'https://dailytrust.com/feed/',               category: 'nigeria'  },
  { name: 'This Day',      url: 'https://www.thisdaylive.com/feed/',          category: 'nigeria'  },
  { name: 'BusinessDay',   url: 'https://businessday.ng/feed/',               category: 'business' },
  { name: 'TechCabal',     url: 'https://techcabal.com/feed/',                category: 'tech'     },
  { name: 'BBC News',      url: 'https://feeds.bbci.co.uk/news/rss.xml',     category: 'world'    },
  { name: 'Al Jazeera',    url: 'https://www.aljazeera.com/xml/rss/all.xml', category: 'world'    },
];

export const CATEGORIES: { key: Category; label: string }[] = [
  { key: 'all',      label: 'All News' },
  { key: 'nigeria',  label: 'Nigeria'  },
  { key: 'politics', label: 'Politics' },
  { key: 'business', label: 'Business' },
  { key: 'world',    label: 'World'    },
  { key: 'tech',     label: 'Tech'     },
];

const CATEGORY_KEYWORDS: Record<string, string[]> = {
  politics: ['president','senate','minister','government','election','party','governor','aso rock'],
  business: ['economy','gdp','market','stock','bank','naira','oil','trade','finance','investment'],
  tech:     ['ai','tech','startup','app','digital','software','internet','innovation'],
  world:    ['us','uk','china','europe','war','ukraine','israel','global','international'],
};

export function guessCategory(title: string, description: string, defaultCat: Category): Category {
  const text = (title + ' ' + description).toLowerCase();
  for (const [cat, words] of Object.entries(CATEGORY_KEYWORDS)) {
    if (words.some(w => text.includes(w))) return cat as Category;
  }
  return defaultCat;
}
