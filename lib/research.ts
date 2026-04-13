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

function buildFallbackAnswer(query: string, user?: SessionUser) {
  const name = user?.name?.trim() || "Researcher";

  return [
    `${name}, here is a focused starting point for researching "${query}".`,
    "",
    "Start by defining the audience, sector, and measurable outcome you want to understand. Strong research gets easier when the topic is narrowed into an exact question.",
    "",
    "Then compare three evidence layers: current practitioner commentary, product or market signals, and peer-reviewed literature. That mix helps you avoid relying on hype alone.",
    "",
    "Finally, test both positive claims and limitations such as trust, cost, regulation, adoption friction, or bias. The sources below are meant to push this from a general AI answer into better validated research.",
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
    answer: aiResponse?.answer ?? buildFallbackAnswer(query, user),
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
