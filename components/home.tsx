"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  BookOpenText,
  Compass,
  LoaderCircle,
  MessageSquareMore,
  PlayCircle,
  Search,
  Sparkles,
} from "lucide-react";

import { Button } from "@/components/ui/button";

// --- SLEEK BLUE THEME VERSION ---
// Functionality unchanged. Visuals upgraded.

export default function Home() {
  const [query, setQuery] = useState("");
  const [messages, setMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const feedRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!feedRef.current) return;
    feedRef.current.scrollTop = feedRef.current.scrollHeight;
  }, [messages, loading]);

  const handleSend = async () => {
    if (!query.trim()) return;

    const userMsg = { role: "user", content: query };
    setMessages((m) => [...m, userMsg]);
    setQuery("");
    setLoading(true);

    try {
      const res = await fetch("/api/research", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }),
      });

      const data = await res.json();

      setMessages((m) => [
        ...m,
        { role: "assistant", content: data.answer, research: data },
      ]);
    } catch {
      setMessages((m) => [
        ...m,
        { role: "assistant", content: "Something went wrong." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-[#071018] via-[#0b1f2e] to-[#0f2f47] text-white">
      <div className="mx-auto flex max-w-7xl">
        {/* SIDEBAR */}
        <aside className="hidden lg:flex w-[300px] flex-col border-r border-white/10 p-6 backdrop-blur-xl bg-white/5">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-blue-500/20">
              <Search size={18} />
            </div>
            <div>
              <h2 className="font-semibold">Search Box</h2>
              <p className="text-xs text-blue-200/70">AI Research</p>
            </div>
          </div>

          <div className="mt-8 space-y-3">
            {["AI Answers", "Video Learning", "Journal Sources"].map((t) => (
              <div
                key={t}
                className="rounded-xl bg-white/5 border border-white/10 p-4 text-sm text-blue-100/80"
              >
                {t}
              </div>
            ))}
          </div>
        </aside>

        {/* MAIN */}
        <section className="flex flex-col flex-1">
          {/* HEADER */}
          <div className="sticky top-0 z-50 flex justify-between items-center px-6 py-4 border-b border-white/10 bg-[#071018]/70 backdrop-blur-xl">
            <div>
              <p className="text-xs text-blue-300 uppercase">Conversation</p>
              <h1 className="font-semibold text-lg">Research Assistant</h1>
            </div>

            <div className="flex items-center gap-2 text-sm text-blue-200/70">
              <Compass size={16} />
              {loading ? "Searching..." : "Ready"}
            </div>
          </div>

          {/* CHAT */}
          <div
            ref={feedRef}
            className="flex-1 overflow-y-auto px-4 py-6 space-y-6"
          >
            {messages.length === 0 && (
              <div className="text-center mt-24">
                <h2 className="text-4xl font-semibold">
                  Ask anything
                </h2>
                <p className="text-blue-200/70 mt-3">
                  Answers, videos, and research in one place.
                </p>
              </div>
            )}

            {messages.map((msg, i) => (
              <div
                key={i}
                className={`max-w-3xl ${
                  msg.role === "user" ? "ml-auto" : "mr-auto"
                }`}
              >
                <div
                  className={`rounded-2xl px-5 py-4 text-sm leading-7 shadow ${
                    msg.role === "user"
                      ? "bg-gradient-to-br from-blue-500/30 to-cyan-400/30 border border-blue-400/30"
                      : "bg-white/5 border border-white/10"
                  }`}
                >
                  {msg.content}
                </div>

                {/* EXTRA DATA */}
                {msg.research && (
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    {/* VIDEOS */}
                    <div className="bg-white/5 border border-white/10 rounded-xl p-4">
                      <div className="flex items-center gap-2 text-blue-300">
                        <PlayCircle size={16} /> Videos
                      </div>
                      <div className="mt-3 space-y-2">
                        {msg.research.videos.map((v: any) => (
                          <a
                            key={v.url}
                            href={v.url}
                            target="_blank"
                            className="block text-sm text-blue-200 hover:text-white"
                          >
                            {v.title}
                          </a>
                        ))}
                      </div>
                    </div>

                    {/* JOURNALS */}
                    <div className="bg-white/5 border border-white/10 rounded-xl p-4">
                      <div className="flex items-center gap-2 text-cyan-300">
                        <BookOpenText size={16} /> Journals
                      </div>
                      <div className="mt-3 space-y-2">
                        {msg.research.journals.map((j: any) => (
                          <a
                            key={j.url}
                            href={j.url}
                            target="_blank"
                            className="block text-sm text-blue-200 hover:text-white"
                          >
                            {j.title}
                          </a>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-2 text-blue-200/70">
                <LoaderCircle className="animate-spin" size={16} />
                Thinking...
              </div>
            )}
          </div>

          {/* INPUT */}
          <div className="sticky bottom-0 px-4 py-4 border-t border-white/10 bg-[#071018]/80 backdrop-blur-xl">
            <div className="flex gap-3 max-w-4xl mx-auto">
              <textarea
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder="Ask anything..."
                className="flex-1 resize-none rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-sm outline-none focus:border-blue-400"
              />

              <Button
                onClick={handleSend}
                disabled={loading}
                className="rounded-xl px-6 bg-gradient-to-br from-blue-400 to-cyan-400 text-black"
              >
                {loading ? (
                  <LoaderCircle className="animate-spin" size={16} />
                ) : (
                  <Sparkles size={16} />
                )}
              </Button>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
