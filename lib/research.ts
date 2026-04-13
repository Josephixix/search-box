import { openai } from "@ai-sdk/openai";
import { generateObject, generateText } from "ai";
import { z } from "zod";

type SessionUser = {
  name?: string;
  email?: string;
};

const researchSchema = z.object({
  answer: z.string(),
  followUps: z.array(z.string()).min(3).max(3),
});

type VideoRecommendation = {
  title: string;
  channel: string;
  url: string;
  note: string;
};

type JournalReference = {
  title: string;
  authors: string;
  year: string;
  journal: string;
  doi: string;
  url: string;
};

type ResearchResponse = {
  answer: string;
  followUps: string[];
  videos: VideoRecommendation[];
  journals: JournalReference[];
  mode: "live" | "fallback";
};

type CrossrefItem = {
  title?: string[];
  author?: Array<{ given?: string; family?: string }>;
  issued?: { "date-parts"?: number[][] };
  "container-title"?: string[];
  DOI?: string;
  URL?: string;
};

function buildFallbackAnswer(query: string) {
  const normalizedQuery = query.trim();
  const lowerQuery = normalizedQuery.toLowerCase();

  if (lowerQuery.startsWith("what is ") || lowerQuery.startsWith("define ")) {
    return [
      `${normalizedQuery} refers to the core meaning, purpose, and practical use of the topic being asked about.`,
      "",
      "In simple terms, a definition should explain what the thing is, what it does, and why it matters. A strong answer usually includes the basic concept, the context where it is used, and any important characteristics that make it different from similar ideas.",
      "",
      "If you want, I can also turn this into a beginner-friendly explanation, a technical definition, or examples.",
    ].join("\n");
  }

  if (lowerQuery.includes("how to cook")) {
    return [
      "Cooking means preparing food by combining ingredients and using heat or other techniques to make them safe, flavorful, and enjoyable to eat.",
      "",
      "At a basic level, cooking includes actions like chopping, seasoning, boiling, frying, roasting, baking, or steaming. The goal is not only to heat food, but also to improve taste, texture, and nutrition while making ingredients easier and safer to consume.",
      "",
      "For a beginner, learning how to cook usually starts with understanding a few essentials: how to use salt and seasoning, how to control heat, how long foods take to cook, and how to follow simple recipes. Once those basics are clear, cooking becomes the skill of turning raw ingredients into complete meals.",
    ].join("\n");
  }

  return [
    `"${normalizedQuery}" can be understood by looking at its meaning, purpose, and the context in which it is used.`,
    "",
    "A useful definition explains the topic in direct language, describes its main function or role, and highlights the important features that shape how people understand it in practice.",
    "",
    "When a topic is broad, the clearest explanation usually combines a plain-language meaning with a little context, such as where it appears, why it matters, and how it connects to real examples.",
    "",
    "If you want, I can next break this down into examples, step-by-step basics, or a more advanced explanation.",
  ].join("\n");
}

function buildFallbackVideos(query: string): VideoRecommendation[] {
  const encoded = encodeURIComponent(query);

  return [
    {
      title: `YouTube search: ${query} tutorial`,
      channel: "YouTube Search",
      url: `https://www.youtube.com/results?search_query=${encoded}+tutorial`,
      note: "Practical tutorial-oriented results related to your topic.",
    },
    {
      title: `YouTube search: ${query} expert insights`,
      channel: "YouTube Search",
      url: `https://www.youtube.com/results?search_query=${encoded}+expert+insights`,
      note: "A second pass focused on commentary, talks, and explainers.",
    },
  ];
}

function buildFallbackJournals(query: string): JournalReference[] {
  const encoded = encodeURIComponent(query);

  return [
    {
      title: `Google Scholar search for ${query}`,
      authors: "Multiple authors",
      year: "Live",
      journal: "Google Scholar",
      doi: "Search",
      url: `https://scholar.google.com/scholar?q=${encoded}`,
    },
    {
      title: `Crossref search for ${query}`,
      authors: "Multiple authors",
      year: "Live",
      journal: "Crossref",
      doi: "Search",
      url: `https://search.crossref.org/?q=${encoded}`,
    },
  ];
}

async function fetchJournalReferences(query: string): Promise<JournalReference[]> {
  try {
    const response = await fetch(
      `https://api.crossref.org/works?query.title=${encodeURIComponent(query)}&rows=3&sort=relevance`,
      {
        headers: {
          "User-Agent": "SearchBoxResearchBot/1.0 (research workspace)",
        },
        next: { revalidate: 3600 },
      },
    );

    if (!response.ok) {
      throw new Error("Crossref request failed");
    }

    const data = (await response.json()) as {
      message?: { items?: CrossrefItem[] };
    };

    const items = data.message?.items ?? [];

    return items.slice(0, 3).map((item) => ({
      title: item.title?.[0] ?? "Untitled reference",
      authors:
        item.author
          ?.map((author) => [author.given, author.family].filter(Boolean).join(" "))
          .filter(Boolean)
          .join(", ") || "Unknown authors",
      year: String(item.issued?.["date-parts"]?.[0]?.[0] ?? "Unknown"),
      journal: item["container-title"]?.[0] ?? "Journal source",
      doi: item.DOI ?? "Unavailable",
      url: item.URL ?? `https://doi.org/${item.DOI ?? ""}`,
    }));
  } catch {
    return buildFallbackJournals(query);
  }
}

async function fetchYoutubeRecommendations(
  query: string,
): Promise<VideoRecommendation[]> {
  const apiKey = process.env.YOUTUBE_API_KEY;

  if (!apiKey) {
    return buildFallbackVideos(query);
  }

  try {
    const response = await fetch(
      `https://www.googleapis.com/youtube/v3/search?part=snippet&maxResults=2&type=video&q=${encodeURIComponent(
        `${query} tutorial OR insights`,
      )}&key=${apiKey}`,
      { next: { revalidate: 3600 } },
    );

    if (!response.ok) {
      throw new Error("YouTube request failed");
    }

    const data = (await response.json()) as {
      items?: Array<{
        id?: { videoId?: string };
        snippet?: {
          title?: string;
          channelTitle?: string;
          description?: string;
        };
      }>;
    };

    const items = data.items ?? [];

    if (items.length === 0) {
      return buildFallbackVideos(query);
    }

    return items.map((item) => ({
      title: item.snippet?.title ?? "YouTube recommendation",
      channel: item.snippet?.channelTitle ?? "YouTube",
      url: `https://www.youtube.com/watch?v=${item.id?.videoId ?? ""}`,
      note:
        item.snippet?.description?.slice(0, 160) ||
        "Suggested video related to your research topic.",
    }));
  } catch {
    return buildFallbackVideos(query);
  }
}

async function generateAnswer(query: string, user?: SessionUser) {
  if (!process.env.OPENAI_API_KEY) {
    return null;
  }

  try {
    const { object } = await generateObject({
      model: openai(process.env.OPENAI_MODEL || "gpt-4.1-mini"),
      schema: researchSchema,
      prompt: [
        "You are Search Box, an AI research assistant.",
        "Return a concise research answer with balanced claims and practical next steps.",
        `User name: ${user?.name || "Researcher"}`,
        `Research query: ${query}`,
      ].join("\n"),
    });

    if (object.answer.trim().length > 0) {
      return object;
    }

    throw new Error("Empty research object");
  } catch {
    try {
      const { text } = await generateText({
        model: openai(process.env.OPENAI_MODEL || "gpt-4.1-mini"),
        prompt: [
          "You are Search Box, an AI research assistant.",
          "Respond in 3 short paragraphs with practical framing, key considerations, and what to investigate next.",
          `User name: ${user?.name || "Researcher"}`,
          `Research query: ${query}`,
        ].join("\n"),
      });

      return {
        answer: text,
        followUps: [
          `${query} case studies`,
          `${query} risks and limitations`,
          `${query} academic literature review`,
        ],
      };
    } catch {
      return null;
    }
  }
}

export async function createResearchResponse(
  query: string,
  user?: SessionUser,
): Promise<ResearchResponse> {
  const [aiResponse, journals, videos] = await Promise.all([
    generateAnswer(query, user),
    fetchJournalReferences(query),
    fetchYoutubeRecommendations(query),
  ]);

  return {
    answer: aiResponse?.answer ?? buildFallbackAnswer(query),
    followUps: aiResponse?.followUps ?? [
      `${query} case studies`,
      `${query} risks and limitations`,
      `${query} academic literature review`,
    ],
    journals,
    videos,
    mode: aiResponse ? "live" : "fallback",
  };
}
