"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  BookOpenText,
  LoaderCircle,
  PlayCircle,
  Search,
  Sparkles,
} from "lucide-react";

import { Button } from "@/components/ui/button";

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

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
  research?: ResearchResponse;
};

const starterPrompts = [
  "how to cook pasta properly",
  "best way to learn JavaScript in 2026",
  "explain AI search vs traditional search",
  "how to research climate change misinformation",
];

export default function Home() {
  const [query, setQuery] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [isAtBottom, setIsAtBottom] = useState(true);
  const feedRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!feedRef.current || !isAtBottom) {
      return;
    }

    feedRef.current.scrollTo({
      top: feedRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, loading, isAtBottom]);

  const handleScroll = () => {
    if (!feedRef.current) {
      return;
    }

    const { scrollTop, scrollHeight, clientHeight } = feedRef.current;
    setIsAtBottom(scrollHeight - (scrollTop + clientHeight) < 80);
  };

  const handlePromptSelect = (value: string) => {
    setQuery(value);
  };

  const handleSend = async () => {
    const trimmedQuery = query.trim();

    if (!trimmedQuery) {
      return;
    }

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      role: "user",
      content: trimmedQuery,
    };

    setMessages((current) => [...current, userMessage]);
    setQuery("");
    setLoading(true);
    setIsAtBottom(true);

    try {
      const response = await fetch("/api/research", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          query: trimmedQuery,
        }),
      });

      if (!response.ok) {
        throw new Error("Unable to generate a research response.");
      }

      const payload = (await response.json()) as ResearchResponse;

      setMessages((current) => [
        ...current,
        {
          id: `assistant-${Date.now()}`,
          role: "assistant",
          content: payload.answer,
          research: payload,
        },
      ]);
    } catch (error) {
      setMessages((current) => [
        ...current,
        {
          id: `assistant-error-${Date.now()}`,
          role: "assistant",
          content:
            error instanceof Error
              ? error.message
              : "Something went wrong while creating the research answer.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,rgba(43,80,72,0.14),transparent_25%),linear-gradient(180deg,#f5efe3_0%,#f8f5ef_45%,#f1ebdf_100%)] px-3 py-3 text-[#161511] sm:px-4 sm:py-4">
      <section className="mx-auto flex h-[calc(100vh-1.5rem)] max-w-6xl flex-col overflow-hidden rounded-[2rem] border border-white/60 bg-[linear-gradient(180deg,rgba(255,255,255,0.82),rgba(252,248,241,0.9))] shadow-[0_30px_120px_rgba(72,57,31,0.12)] backdrop-blur sm:h-[calc(100vh-2rem)]">
        <header className="border-b border-[#eadfca] px-4 py-4 sm:px-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex size-11 items-center justify-center rounded-2xl bg-[#173f38] text-white shadow-[0_14px_30px_rgba(23,63,56,0.28)]">
                <Search className="size-5" />
              </div>
              <div>
                <p className="text-xl font-medium tracking-[-0.03em]">
                  Search Box
                </p>
                <p className="text-xs uppercase tracking-[0.28em] text-[#7a6f5d]">
                  Modern research chat
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {starterPrompts.map((prompt) => (
                <button
                  key={prompt}
                  onClick={() => handlePromptSelect(prompt)}
                  className="rounded-full border border-[#e7d9bc] bg-white/85 px-3 py-2 text-xs text-[#544b3f] transition hover:border-[#caa76f] hover:bg-[#fff9ef]"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        </header>

        <div
          ref={feedRef}
          onScroll={handleScroll}
          className="flex-1 overflow-y-auto px-4 py-5 sm:px-6"
        >
          <div className="mx-auto flex w-full max-w-4xl flex-col gap-5 pb-32">
            {messages.length === 0 ? (
              <div className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
                <div className="rounded-[2rem] border border-[#eadfca] bg-[linear-gradient(135deg,#fffdf8,#f7efdf)] p-6 shadow-[0_18px_50px_rgba(102,77,35,0.08)]">
                  <div className="inline-flex items-center gap-2 rounded-full border border-[#dac49a] bg-white/80 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-[#7a5d31]">
                    Search Box
                    <span className="h-1.5 w-1.5 rounded-full bg-[#173f38]" />
                    Research Mode
                  </div>
                  <h1 className="mt-5 max-w-2xl text-4xl leading-tight sm:text-5xl">
                    Ask a question and get an answer that actually helps.
                  </h1>
                  <p className="mt-4 max-w-2xl text-sm leading-7 text-[#645c50] sm:text-base">
                    This is now a chat-first interface. Ask anything, get a
                    direct answer, then keep going with video suggestions,
                    journal references, and better follow-up prompts.
                  </p>
                </div>

                <div className="rounded-[2rem] border border-[#eadfca] bg-[#173f38] p-6 text-white shadow-[0_18px_50px_rgba(23,63,56,0.2)]">
                  <p className="text-xs uppercase tracking-[0.24em] text-[#d6c9ad]">
                    Included in every reply
                  </p>
                  <div className="mt-5 space-y-3">
                    <div className="rounded-[1.2rem] bg-white/8 p-4">
                      <p className="text-sm font-semibold">Direct answer</p>
                      <p className="mt-1 text-sm text-[#d6c9ad]">
                        Cleaner and more useful than generic search boilerplate.
                      </p>
                    </div>
                    <div className="rounded-[1.2rem] bg-white/8 p-4">
                      <p className="text-sm font-semibold">2 YouTube picks</p>
                      <p className="mt-1 text-sm text-[#d6c9ad]">
                        Tutorials or insight videos related to the query.
                      </p>
                    </div>
                    <div className="rounded-[1.2rem] bg-white/8 p-4">
                      <p className="text-sm font-semibold">Journal references</p>
                      <p className="mt-1 text-sm text-[#d6c9ad]">
                        Academic context when available for deeper research.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ) : null}

            {messages.map((message) => (
              <article
                key={message.id}
                className={
                  message.role === "user"
                    ? "ml-auto max-w-3xl rounded-[1.6rem] bg-[linear-gradient(135deg,#173f38,#24544b)] px-5 py-4 text-white shadow-[0_18px_50px_rgba(23,63,56,0.22)]"
                    : "max-w-4xl rounded-[1.8rem] border border-[#eadbc0] bg-[linear-gradient(180deg,#fffdf8,#fcf7ef)] px-5 py-5 text-[#252118] shadow-[0_16px_40px_rgba(105,78,36,0.06)]"
                }
              >
                <div className="text-xs uppercase tracking-[0.22em] opacity-70">
                  {message.role === "user" ? "You" : "Search Box"}
                </div>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-7 sm:text-[15px]">
                  {message.content}
                </p>

                {message.research ? (
                  <div className="mt-5 grid gap-4 lg:grid-cols-2">
                    <div className="rounded-[1.3rem] border border-[#eadbc0] bg-[#fbf6ed] p-4">
                      <div className="flex items-center gap-2 text-[#7b5d2c]">
                        <PlayCircle className="size-4" />
                        <p className="text-sm font-semibold">YouTube picks</p>
                      </div>
                      <div className="mt-3 space-y-3">
                        {message.research.videos.map((video) => (
                          <a
                            key={video.url}
                            href={video.url}
                            target="_blank"
                            rel="noreferrer"
                            className="block rounded-[1rem] border border-[#e6d5b8] bg-white p-3 transition hover:border-[#c9ad76] hover:shadow-[0_10px_25px_rgba(115,84,37,0.06)]"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <p className="text-sm font-semibold text-[#1b1914]">
                                  {video.title}
                                </p>
                                <p className="mt-1 text-xs uppercase tracking-[0.18em] text-[#8d7d5e]">
                                  {video.channel}
                                </p>
                              </div>
                              <ArrowUpRight className="mt-0.5 size-4 shrink-0 text-[#90734a]" />
                            </div>
                            <p className="mt-2 text-sm leading-6 text-[#645d4f]">
                              {video.note}
                            </p>
                          </a>
                        ))}
                      </div>
                    </div>

                    <div className="rounded-[1.3rem] border border-[#eadbc0] bg-[#fbf6ed] p-4">
                      <div className="flex items-center gap-2 text-[#7b5d2c]">
                        <BookOpenText className="size-4" />
                        <p className="text-sm font-semibold">
                          Journal references
                        </p>
                      </div>
                      <div className="mt-3 space-y-3">
                        {message.research.journals.map((journal) => (
                          <a
                            key={`${journal.title}-${journal.doi}`}
                            href={journal.url}
                            target="_blank"
                            rel="noreferrer"
                            className="block rounded-[1rem] border border-[#e6d5b8] bg-white p-3 transition hover:border-[#c9ad76] hover:shadow-[0_10px_25px_rgba(115,84,37,0.06)]"
                          >
                            <p className="text-sm font-semibold text-[#1b1914]">
                              {journal.title}
                            </p>
                            <p className="mt-2 text-sm text-[#5f584a]">
                              {journal.authors}
                            </p>
                            <p className="mt-1 text-xs uppercase tracking-[0.16em] text-[#8d7d5e]">
                              {journal.journal} - {journal.year}
                            </p>
                          </a>
                        ))}
                      </div>
                    </div>

                    <div className="rounded-[1.3rem] border border-[#eadbc0] bg-[#fbf6ed] p-4 lg:col-span-2">
                      <div className="flex items-center gap-2 text-[#7b5d2c]">
                        <Sparkles className="size-4" />
                        <p className="text-sm font-semibold">
                          Suggested follow-up searches
                        </p>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {message.research.followUps.map((followUp) => (
                          <button
                            key={followUp}
                            onClick={() => setQuery(followUp)}
                            className="rounded-full border border-[#dcc8a3] bg-white px-4 py-2 text-sm text-[#554e42] transition hover:border-[#c9ad76] hover:bg-[#fff7ea]"
                          >
                            {followUp}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : null}
              </article>
            ))}

            {loading ? (
              <article className="max-w-2xl rounded-[1.8rem] border border-[#eadbc0] bg-[linear-gradient(180deg,#fffdf8,#fcf7ef)] px-5 py-5 text-[#252118] shadow-[0_16px_40px_rgba(105,78,36,0.06)]">
                <div className="text-xs uppercase tracking-[0.22em] text-[#8d7d5e]">
                  Search Box
                </div>
                <div className="mt-3 flex items-center gap-3 text-sm text-[#5b5448]">
                  <LoaderCircle className="size-4 animate-spin text-[#7b5d2c]" />
                  Thinking through your question...
                </div>
              </article>
            ) : null}
          </div>
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 mx-auto flex max-w-6xl justify-center px-3 pb-3 sm:px-4 sm:pb-4">
          <div className="pointer-events-auto w-full rounded-[1.8rem] border border-[#e8dcc6] bg-[linear-gradient(180deg,rgba(255,253,248,0.95),rgba(247,240,229,0.96))] p-3 shadow-[0_-10px_30px_rgba(72,57,31,0.06),0_18px_50px_rgba(72,57,31,0.12)] backdrop-blur">
            <div className="mx-auto flex max-w-4xl flex-col gap-3 sm:flex-row sm:items-end">
              <div className="flex-1">
                <label
                  htmlFor="research-query"
                  className="mb-2 block text-xs uppercase tracking-[0.22em] text-[#8b7b57]"
                >
                  Ask Search Box
                </label>
                <textarea
                  id="research-query"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && !event.shiftKey) {
                      event.preventDefault();
                      void handleSend();
                    }
                  }}
                  placeholder="Ask anything..."
                  className="min-h-24 w-full resize-none rounded-[1.35rem] border border-[#eadbc0] bg-white px-4 py-4 text-sm leading-6 text-[#302d25] outline-none transition placeholder:text-[#9d927e] focus:border-[#c9ad76]"
                />
              </div>
              <Button
                onClick={handleSend}
                disabled={loading}
                className="h-12 rounded-full bg-[#173f38] px-6 text-white hover:bg-[#12332d] sm:mb-1"
              >
                {loading ? (
                  <>
                    <LoaderCircle className="size-4 animate-spin" />
                    Sending
                  </>
                ) : (
                  <>
                    <Sparkles className="size-4" />
                    Ask
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
