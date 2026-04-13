"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpenText,
  CircleUserRound,
  LoaderCircle,
  LockKeyhole,
  LogOut,
  PlayCircle,
  Search,
  Sparkles,
} from "lucide-react";

import Hero from "@/components/hero";
import { Button } from "@/components/ui/button";

type AuthMode = "login" | "register";

type SessionUser = {
  name: string;
  email: string;
};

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

const SESSION_KEY = "search-box-session";
const DEFAULT_PROMPT =
  "How can I research the impact of AI search on higher education?";

const starterPrompts = [
  "Best way to research renewable energy adoption trends",
  "Find academic and practical insights about AI in healthcare",
  "How should I study user trust in AI search systems?",
];

function parseStoredSession(value: string | null): SessionUser | null {
  if (!value) {
    return null;
  }

  try {
    return JSON.parse(value) as SessionUser;
  } catch {
    return null;
  }
}

export default function Home() {
  const [authMode, setAuthMode] = useState<AuthMode>("register");
  const [session, setSession] = useState<SessionUser | null>(null);
  const [showAuth, setShowAuth] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [query, setQuery] = useState(DEFAULT_PROMPT);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const chatRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    setSession(parseStoredSession(window.localStorage.getItem(SESSION_KEY)));
  }, []);

  const signedInLabel = useMemo(() => {
    if (!session) {
      return "Guest mode";
    }

    return `${session.name} - ${session.email}`;
  }, [session]);

  const jumpToChat = () => {
    chatRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleAuthSubmit = () => {
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (!trimmedEmail || password.trim().length < 4) {
      return;
    }

    const nextSession = {
      name: trimmedName || trimmedEmail.split("@")[0] || "Researcher",
      email: trimmedEmail,
    };

    window.localStorage.setItem(SESSION_KEY, JSON.stringify(nextSession));
    setSession(nextSession);
    setShowAuth(false);
    setPassword("");
  };

  const handleLogout = () => {
    window.localStorage.removeItem(SESSION_KEY);
    setSession(null);
  };

  const handlePromptSelect = (value: string) => {
    setQuery(value);
    jumpToChat();
  };

  const handleSend = async () => {
    const trimmedQuery = query.trim();

    if (!trimmedQuery) {
      return;
    }

    if (!session) {
      setShowAuth(true);
      return;
    }

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      role: "user",
      content: trimmedQuery,
    };

    setMessages((current) => [...current, userMessage]);
    setLoading(true);

    try {
      const response = await fetch("/api/research", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          query: trimmedQuery,
          user: session,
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
      setQuery("");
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
    <main className="min-h-screen bg-[#f7f1e6] text-[#1b1914]">
      <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
        <header className="flex items-center justify-between rounded-full border border-white/65 bg-white/70 px-4 py-3 shadow-[0_10px_40px_rgba(101,74,33,0.08)] backdrop-blur">
          <div className="flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-full bg-[#1f443d] text-white">
              <Search className="size-5" />
            </div>
            <div>
              <p className="text-xl">Search Box</p>
              <p className="text-xs uppercase tracking-[0.24em] text-[#7b725f]">
                AI research system
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden rounded-full border border-[#e3d6bb] bg-[#faf6ee] px-4 py-2 text-sm text-[#625a4c] sm:block">
              {signedInLabel}
            </div>
            {session ? (
              <Button
                variant="outline"
                className="rounded-full border-[#d8c7a4] bg-white px-4"
                onClick={handleLogout}
              >
                <LogOut className="size-4" />
                Sign out
              </Button>
            ) : (
              <Button
                className="rounded-full bg-[#1f443d] px-5 text-white hover:bg-[#16332e]"
                onClick={() => setShowAuth(true)}
              >
                <LockKeyhole className="size-4" />
                Sign in
              </Button>
            )}
          </div>
        </header>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <Hero onJumpToChat={jumpToChat} />

          <aside className="rounded-[2rem] border border-white/60 bg-[#1f443d] p-6 text-white shadow-[0_28px_100px_rgba(31,68,61,0.22)]">
            <div className="flex items-center gap-2 text-[#d8d2bf]">
              <Sparkles className="size-4" />
              <span className="text-xs uppercase tracking-[0.26em]">
                Research flow
              </span>
            </div>
            <h2 className="mt-4 text-3xl leading-tight">
              A focused workspace for asking, validating, and learning.
            </h2>
            <div className="mt-6 space-y-4">
              <div className="rounded-[1.5rem] border border-white/10 bg-white/8 p-4">
                <p className="text-sm font-semibold text-white">
                  1. Ask a question
                </p>
                <p className="mt-1 text-sm leading-6 text-[#d8d2bf]">
                  Start with a topic, problem, or trend you want to understand.
                </p>
              </div>
              <div className="rounded-[1.5rem] border border-white/10 bg-white/8 p-4">
                <p className="text-sm font-semibold text-white">
                  2. Read the AI answer
                </p>
                <p className="mt-1 text-sm leading-6 text-[#d8d2bf]">
                  Search Box returns a research-friendly summary, not just a raw
                  dump of links.
                </p>
              </div>
              <div className="rounded-[1.5rem] border border-white/10 bg-white/8 p-4">
                <p className="text-sm font-semibold text-white">
                  3. Keep going with sources
                </p>
                <p className="mt-1 text-sm leading-6 text-[#d8d2bf]">
                  Every answer also includes two YouTube resources and journal
                  references for deeper validation.
                </p>
              </div>
            </div>
          </aside>
        </div>

        <section ref={chatRef} className="mt-6 grid gap-6 lg:grid-cols-[0.7fr_1.3fr]">
          <div className="rounded-[2rem] border border-white/60 bg-white/78 p-6 shadow-[0_24px_80px_rgba(93,68,31,0.1)] backdrop-blur">
            <div className="flex items-center gap-2 text-[#7b5d2c]">
              <CircleUserRound className="size-4" />
              <span className="text-xs uppercase tracking-[0.26em]">
                Researcher access
              </span>
            </div>
            <h2 className="mt-4 text-3xl">Account layer</h2>
            <p className="mt-3 text-sm leading-6 text-[#615a4d]">
              This app includes a clean auth surface so the experience feels
              like a real research product. You can sign in locally and start a
              session immediately.
            </p>

            <div className="mt-6 rounded-[1.5rem] border border-[#ecdcc1] bg-[#fbf7ef] p-4">
              <p className="text-sm font-semibold text-[#1b1914]">
                Session status
              </p>
              <p className="mt-2 text-sm text-[#6a6254]">{signedInLabel}</p>
              {!session ? (
                <Button
                  className="mt-4 w-full rounded-full bg-[#1f443d] text-white hover:bg-[#16332e]"
                  onClick={() => setShowAuth(true)}
                >
                  Open auth
                </Button>
              ) : null}
            </div>

            <div className="mt-6">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8c7b58]">
                Starter prompts
              </p>
              <div className="mt-3 flex flex-col gap-3">
                {starterPrompts.map((prompt) => (
                  <button
                    key={prompt}
                    onClick={() => handlePromptSelect(prompt)}
                    className="rounded-[1.25rem] border border-[#ebddc3] bg-white px-4 py-3 text-left text-sm leading-6 text-[#50493e] transition hover:border-[#c9ad76] hover:bg-[#fffaf2]"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <section className="rounded-[2rem] border border-white/60 bg-white/84 p-6 shadow-[0_24px_80px_rgba(93,68,31,0.1)] backdrop-blur">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.26em] text-[#8b7b57]">
                  Research chat
                </p>
                <h2 className="mt-2 text-3xl">Search with context</h2>
              </div>
              <div className="rounded-full border border-[#ecdcc1] bg-[#fbf7ef] px-4 py-2 text-xs uppercase tracking-[0.2em] text-[#7b5d2c]">
                {loading ? "Thinking" : "Ready"}
              </div>
            </div>

            <div className="mt-6 rounded-[1.75rem] border border-[#efe2ca] bg-[#fdfaf4] p-4">
              <label
                htmlFor="research-query"
                className="text-sm font-semibold text-[#1b1914]"
              >
                Ask Search Box
              </label>
              <textarea
                id="research-query"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Research a topic, compare trends, or ask for a study-backed overview."
                className="mt-3 min-h-32 w-full resize-none rounded-[1.25rem] border border-[#eadbc0] bg-white px-4 py-4 text-sm leading-6 text-[#302d25] outline-none transition placeholder:text-[#9d927e] focus:border-[#c9ad76]"
              />
              <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs leading-5 text-[#7d725e]">
                  Signed-in users receive AI answer blocks, 2 YouTube picks, and
                  journal references.
                </p>
                <Button
                  onClick={handleSend}
                  disabled={loading}
                  className="rounded-full bg-[#1f443d] px-6 text-white hover:bg-[#16332e]"
                >
                  {loading ? (
                    <>
                      <LoaderCircle className="size-4 animate-spin" />
                      Researching
                    </>
                  ) : (
                    <>
                      <Sparkles className="size-4" />
                      Run search
                    </>
                  )}
                </Button>
              </div>
            </div>

            <div className="mt-6 space-y-5">
              {messages.length === 0 ? (
                <div className="rounded-[1.5rem] border border-dashed border-[#ddcaa8] bg-[#fffaf2] p-6">
                  <p className="text-sm font-semibold text-[#6d5630]">
                    No results yet
                  </p>
                  <p className="mt-2 text-sm leading-6 text-[#6a6254]">
                    Start with a research question and Search Box will respond
                    with a summary, follow-up prompts, videos, and academic
                    references.
                  </p>
                </div>
              ) : null}

              {messages.map((message) => (
                <article
                  key={message.id}
                  className={
                    message.role === "user"
                      ? "ml-auto max-w-3xl rounded-[1.5rem] bg-[#1f443d] px-5 py-4 text-white"
                      : "max-w-4xl rounded-[1.5rem] border border-[#eadbc0] bg-[#fffdf8] px-5 py-5 text-[#252118]"
                  }
                >
                  <div className="text-xs uppercase tracking-[0.2em] opacity-70">
                    {message.role === "user" ? "You" : "Search Box"}
                  </div>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-7">
                    {message.content}
                  </p>

                  {message.research ? (
                    <div className="mt-5 grid gap-4 lg:grid-cols-2">
                      <div className="rounded-[1.25rem] border border-[#eadbc0] bg-[#fbf6ed] p-4">
                        <div className="flex items-center gap-2 text-[#7b5d2c]">
                          <PlayCircle className="size-4" />
                          <p className="text-sm font-semibold">
                            YouTube picks
                          </p>
                        </div>
                        <div className="mt-3 space-y-3">
                          {message.research.videos.map((video) => (
                            <a
                              key={video.url}
                              href={video.url}
                              target="_blank"
                              rel="noreferrer"
                              className="block rounded-[1rem] border border-[#e6d5b8] bg-white p-3 transition hover:border-[#c9ad76]"
                            >
                              <p className="text-sm font-semibold text-[#1b1914]">
                                {video.title}
                              </p>
                              <p className="mt-1 text-xs uppercase tracking-[0.18em] text-[#8d7d5e]">
                                {video.channel}
                              </p>
                              <p className="mt-2 text-sm leading-6 text-[#645d4f]">
                                {video.note}
                              </p>
                            </a>
                          ))}
                        </div>
                      </div>

                      <div className="rounded-[1.25rem] border border-[#eadbc0] bg-[#fbf6ed] p-4">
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
                              className="block rounded-[1rem] border border-[#e6d5b8] bg-white p-3 transition hover:border-[#c9ad76]"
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

                      <div className="rounded-[1.25rem] border border-[#eadbc0] bg-[#fbf6ed] p-4 lg:col-span-2">
                        <p className="text-sm font-semibold text-[#7b5d2c]">
                          Suggested follow-up searches
                        </p>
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
                        <p className="mt-3 text-xs text-[#7d725e]">
                          Response mode: {message.research.mode}
                        </p>
                      </div>
                    </div>
                  ) : null}
                </article>
              ))}
            </div>
          </section>
        </section>
      </div>

      {showAuth ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1b1914]/45 px-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-[2rem] border border-white/70 bg-[linear-gradient(180deg,#fffdf8,#f6eedf)] p-6 shadow-[0_30px_120px_rgba(33,25,13,0.28)]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.24em] text-[#8d7d5e]">
                  Search Box auth
                </p>
                <h3 className="mt-2 text-3xl text-[#1b1914]">
                  {authMode === "register" ? "Create access" : "Welcome back"}
                </h3>
                <p className="mt-2 text-sm leading-6 text-[#665f52]">
                  Save a lightweight local session so the research workspace
                  feels like a real signed-in product.
                </p>
              </div>
              <button
                onClick={() => setShowAuth(false)}
                className="rounded-full border border-[#ddcaa8] px-3 py-1 text-sm text-[#6f6554] transition hover:bg-white"
              >
                Close
              </button>
            </div>

            <div className="mt-6 grid grid-cols-2 rounded-full border border-[#e3d6bb] bg-white/75 p-1">
              <button
                onClick={() => setAuthMode("register")}
                className={`rounded-full px-4 py-2 text-sm transition ${
                  authMode === "register"
                    ? "bg-[#1f443d] text-white"
                    : "text-[#6f6554]"
                }`}
              >
                Register
              </button>
              <button
                onClick={() => setAuthMode("login")}
                className={`rounded-full px-4 py-2 text-sm transition ${
                  authMode === "login" ? "bg-[#1f443d] text-white" : "text-[#6f6554]"
                }`}
              >
                Login
              </button>
            </div>

            <div className="mt-6 space-y-4">
              {authMode === "register" ? (
                <label className="block">
                  <span className="text-sm font-medium text-[#2d281f]">
                    Name
                  </span>
                  <input
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Researcher name"
                    className="mt-2 w-full rounded-[1rem] border border-[#e3d6bb] bg-white px-4 py-3 text-sm outline-none focus:border-[#c9ad76]"
                  />
                </label>
              ) : null}

              <label className="block">
                <span className="text-sm font-medium text-[#2d281f]">Email</span>
                <input
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  className="mt-2 w-full rounded-[1rem] border border-[#e3d6bb] bg-white px-4 py-3 text-sm outline-none focus:border-[#c9ad76]"
                />
              </label>

              <label className="block">
                <span className="text-sm font-medium text-[#2d281f]">
                  Password
                </span>
                <input
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Minimum 4 characters"
                  className="mt-2 w-full rounded-[1rem] border border-[#e3d6bb] bg-white px-4 py-3 text-sm outline-none focus:border-[#c9ad76]"
                />
              </label>

              <Button
                onClick={handleAuthSubmit}
                className="w-full rounded-full bg-[#1f443d] py-6 text-white hover:bg-[#16332e]"
              >
                {authMode === "register" ? "Create account" : "Login"}
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </main>
  );
}
