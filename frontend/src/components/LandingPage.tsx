import { BookOpen, Mic, Sparkles } from 'lucide-react';

interface LandingPageProps {
  onStartPreserve: () => void;
  onViewDemo: () => void;
}

export function LandingPage({ onStartPreserve, onViewDemo }: LandingPageProps) {
  return (
    <div className="space-y-16 py-6 sm:py-10">
      {/* Hero Section */}
      <section className="mx-auto max-w-3xl text-center space-y-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#D49A3A]/40 bg-[#F2E9DC] px-4 py-1.5 text-xs font-medium tracking-wide text-[#6E503D]">
          <span>Traditional Kitchen Wisdom, Preserved</span>
        </div>

        <h1
          className="text-4xl sm:text-5xl md:text-6xl font-semibold tracking-tight text-[#3B2618] leading-[1.12]"
          style={{ fontFamily: 'var(--font-serif)' }}
        >
          Every family recipe lives in a voice, not a measuring cup.
        </h1>

        <p className="mx-auto max-w-2xl text-base sm:text-lg text-[#6E503D] leading-relaxed">
          <strong className="font-semibold text-[#3B2618]">Andaaz Se</strong> listens to a
          grandmother&apos;s natural cooking commentary and turns it into a clear, beginner-friendly
          recipe—while keeping her sensory cues, approximate measurements, and personal touch intact.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
          <button
            type="button"
            onClick={onStartPreserve}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-xl bg-[#B85D3B] px-7 py-3.5 text-base font-semibold text-[#FAF6F0] shadow-sm transition-colors hover:bg-[#9A4A2D] cursor-pointer"
          >
            <Mic className="h-5 w-5" />
            Preserve a Family Recipe
          </button>

          <button
            type="button"
            onClick={onViewDemo}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-[#3B2618]/20 bg-[#F2E9DC]/70 px-6 py-3.5 text-base font-medium text-[#3B2618] transition-colors hover:bg-[#F2E9DC] cursor-pointer"
          >
            <BookOpen className="h-4 w-4 text-[#B85D3B]" />
            Preview Gajar ka Halwa
          </button>
        </div>
      </section>

      {/* Subtle Traditional Divider */}
      <div className="mx-auto flex max-w-xs items-center justify-center gap-4 text-[#D49A3A]/70">
        <span className="h-px flex-1 bg-[#3B2618]/15" />
        <span className="text-sm tracking-widest">✦</span>
        <span className="h-px flex-1 bg-[#3B2618]/15" />
      </div>

      {/* How it works — 3 clean cards */}
      <section className="grid gap-6 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#3B2618]/10 bg-[#F2E9DC]/60 p-6 space-y-3">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#B85D3B]/15 text-[#B85D3B]">
            <Mic className="h-5 w-5" />
          </div>
          <h2
            className="text-xl font-semibold text-[#3B2618]"
            style={{ fontFamily: 'var(--font-serif)' }}
          >
            1. Record or Upload
          </h2>
          <p className="text-sm text-[#6E503D] leading-relaxed">
            Capture a natural voice note in the kitchen—no need to pause, measure with spoons, or
            speak like a cookbook.
          </p>
        </div>

        <div className="rounded-2xl border border-[#3B2618]/10 bg-[#F2E9DC]/60 p-6 space-y-3">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#D49A3A]/20 text-[#9A4A2D]">
            <Sparkles className="h-5 w-5" />
          </div>
          <h2
            className="text-xl font-semibold text-[#3B2618]"
            style={{ fontFamily: 'var(--font-serif)' }}
          >
            2. Structure with Care
          </h2>
          <p className="text-sm text-[#6E503D] leading-relaxed">
            Spoken &ldquo;andaaz&rdquo; phrases are translated into helpful ranges while preserving
            aroma, colour, and texture cues.
          </p>
        </div>

        <div className="rounded-2xl border border-[#3B2618]/10 bg-[#F2E9DC]/60 p-6 space-y-3">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#3B2618]/10 text-[#3B2618]">
            <BookOpen className="h-5 w-5" />
          </div>
          <h2
            className="text-xl font-semibold text-[#3B2618]"
            style={{ fontFamily: 'var(--font-serif)' }}
          >
            3. Review &amp; Keep
          </h2>
          <p className="text-sm text-[#6E503D] leading-relaxed">
            Read through the structured steps, refine any details together, and keep the recipe
            ready for the next generation.
          </p>
        </div>
      </section>
    </div>
  );
}
