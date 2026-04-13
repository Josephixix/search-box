import { ArrowRight, BookOpenText, PlayCircle, Search } from "lucide-react";

type HeroProps = {
  onJumpToChat: () => void;
};

const highlights = [
  {
    icon: Search,
    title: "AI search answers",
    description:
      "Get a direct research summary with themes, signals, risks, and next-step prompts.",
  },
  {
    icon: PlayCircle,
    title: "2 YouTube learning picks",
    description:
      "Each response includes two relevant tutorial or insight videos to keep the research practical.",
  },
  {
    icon: BookOpenText,
    title: "Journal references",
    description:
      "Surface academic references for stronger factual grounding and deeper reading.",
  },
];

export default function Hero({ onJumpToChat }: HeroProps) {
  return (
    <section className="relative overflow-hidden rounded-[2rem] border border-white/60 bg-[linear-gradient(135deg,rgba(255,255,255,0.92),rgba(245,241,233,0.82))] px-6 py-8 shadow-[0_30px_120px_rgba(96,72,40,0.14)] backdrop-blur md:px-10 md:py-12">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(200,157,84,0.2),transparent_35%),radial-gradient(circle_at_bottom_right,rgba(31,68,61,0.18),transparent_30%)]" />
      <div className="relative grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#d8c7a4] bg-white/75 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.26em] text-[#7b5d2c]">
            Search Box
            <span className="h-1.5 w-1.5 rounded-full bg-[#1f443d]" />
            Research Workspace
          </div>
          <h1 className="mt-5 max-w-2xl text-4xl leading-tight text-[#1b1914] sm:text-5xl lg:text-6xl">
            Search smarter with AI, video learning, and journal-backed context.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-[#5e584b] sm:text-lg">
            Search Box is a premium research chat inspired by the clean,
            product-first feel of `validly-master`. Ask a topic, get a useful
            answer, then keep going with tutorial videos and citation-ready
            academic references.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <button
              onClick={onJumpToChat}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#1f443d] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#16332e]"
            >
              Start Researching
              <ArrowRight className="size-4" />
            </button>
            <div className="rounded-full border border-[#d6c7aa] bg-white/80 px-5 py-3 text-sm text-[#6a6254]">
              Lightweight auth included for a signed-in research feel.
            </div>
          </div>
        </div>

        <div className="grid gap-3">
          {highlights.map((item) => (
            <article
              key={item.title}
              className="rounded-[1.5rem] border border-white/70 bg-white/80 p-5 shadow-[0_20px_60px_rgba(89,65,29,0.1)] backdrop-blur"
            >
              <div className="flex items-start gap-4">
                <div className="flex size-11 items-center justify-center rounded-2xl bg-[#f3ead7] text-[#7b5d2c]">
                  <item.icon className="size-5" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-[#1b1914]">
                    {item.title}
                  </h2>
                  <p className="mt-1 text-sm leading-6 text-[#666051]">
                    {item.description}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
