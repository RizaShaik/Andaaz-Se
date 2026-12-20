import { useState } from 'react';
import { ArrowLeft, Clock, FileText, Loader2, Sparkles } from 'lucide-react';
import { generateRecipeFromTranscript, TranscriptionStatusResponse } from '../api/transcription';
import { GeneratedRecipe } from '../types/recipe';

interface TranscriptResultsProps {
  result: TranscriptionStatusResponse;
  fileName: string;
  onBack: () => void;
  onUploadAnother: () => void;
  onRecipeGenerated: (recipe: GeneratedRecipe, reviewedTranscript?: string) => void;
}

export function TranscriptResults({
  result,
  fileName,
  onBack,
  onUploadAnother,
  onRecipeGenerated,
}: TranscriptResultsProps) {
  const rawTranscript = result.transcript?.trim() || '';
  const timestamps = result.timestamps || [];

  const [reviewedTranscript, setReviewedTranscript] = useState(rawTranscript);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generateError, setGenerateError] = useState<string | null>(null);

  const handleGenerate = async () => {
    const trimmed = reviewedTranscript.trim();
    if (!trimmed) return;
    setIsGenerating(true);
    setGenerateError(null);
    try {
      const recipe = await generateRecipeFromTranscript(trimmed, result.language);
      onRecipeGenerated(recipe, trimmed);
    } catch (err) {
      setGenerateError(err instanceof Error ? err.message : 'Failed to generate recipe.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-8 py-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#6E503D] hover:text-[#3B2618] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to home
        </button>

        <button
          type="button"
          onClick={onUploadAnother}
          className="rounded-xl border border-[#3B2618]/20 bg-[#F2E9DC] px-4 py-2 text-sm font-medium text-[#3B2618] hover:bg-[#E8DEC9] cursor-pointer"
        >
          Transcribe Another Recording
        </button>
      </div>

      <header className="rounded-2xl border border-[#3B2618]/10 bg-[#F2E9DC]/70 p-6 sm:p-8 space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#B85D3B]">
          Amazon Transcribe Output
        </p>
        <h1
          className="text-3xl font-semibold text-[#3B2618]"
          style={{ fontFamily: 'var(--font-serif)' }}
        >
          Kitchen Audio Transcript
        </h1>
        <div className="pt-1 flex flex-wrap items-center gap-3 text-xs text-[#6E503D]">
          <span>File: {fileName}</span>
          {result.language && (
            <>
              <span>•</span>
              <span>Language: {result.language}</span>
            </>
          )}
          <span>•</span>
          <span>Job ID: {result.job_id}</span>
        </div>
      </header>

      <section className="rounded-2xl border border-[#3B2618]/10 bg-[#FAF6F0] p-6 sm:p-8 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <FileText className="h-5 w-5 text-[#B85D3B]" />
            <h2
              className="text-2xl font-semibold text-[#3B2618]"
              style={{ fontFamily: 'var(--font-serif)' }}
            >
              Review &amp; Edit Transcript
            </h2>
          </div>
          {reviewedTranscript !== rawTranscript && (
            <button
              type="button"
              onClick={() => setReviewedTranscript(rawTranscript)}
              className="text-xs font-medium text-[#B85D3B] hover:text-[#9A4A2D] cursor-pointer"
            >
              Reset to original
            </button>
          )}
        </div>

        <p className="text-xs text-[#6E503D]">
          Correct any speech-to-text mistakes below before generating your recipe.
        </p>

        <textarea
          value={reviewedTranscript}
          onChange={(e) => setReviewedTranscript(e.target.value)}
          rows={7}
          placeholder="No speech was detected in this recording."
          className="w-full rounded-xl border border-[#3B2618]/20 bg-[#F2E9DC]/40 p-4 text-base leading-relaxed text-[#3B2618] focus:border-[#B85D3B] focus:outline-none"
        />

        {generateError && (
          <div className="rounded-xl border border-[#B85D3B]/40 bg-[#B85D3B]/10 px-4 py-3 text-sm text-[#9A4A2D]">
            {generateError}
          </div>
        )}

        <div className="pt-2 flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={!reviewedTranscript.trim() || isGenerating}
            onClick={handleGenerate}
            className="inline-flex items-center gap-2 rounded-xl bg-[#B85D3B] px-6 py-3 text-sm font-semibold text-[#FAF6F0] hover:bg-[#9A4A2D] cursor-pointer disabled:opacity-60"
          >
            {isGenerating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Structuring your family recipe…
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                {generateError ? 'Retry Recipe Generation' : 'Generate Structured Recipe'}
              </>
            )}
          </button>
        </div>
      </section>

      {timestamps.length > 0 && (
        <section className="rounded-2xl border border-[#3B2618]/10 bg-[#F2E9DC]/50 p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-[#B85D3B]" />
            <h2
              className="text-xl font-semibold text-[#3B2618]"
              style={{ fontFamily: 'var(--font-serif)' }}
            >
              Word Timestamps
            </h2>
          </div>

          <div className="max-h-64 overflow-y-auto flex flex-wrap gap-2">
            {timestamps.slice(0, 120).map((item, idx) => (
              <span
                key={`${item.start_time}-${idx}`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#3B2618]/10 bg-[#FAF6F0] px-2.5 py-1 text-xs text-[#3B2618]"
              >
                <span className="font-medium">{item.word}</span>
                {item.start_time && (
                  <span className="text-[#6E503D]">{Number(item.start_time).toFixed(1)}s</span>
                )}
              </span>
            ))}
          </div>
          {timestamps.length > 120 && (
            <p className="text-xs text-[#6E503D]">
              Showing first 120 of {timestamps.length} timestamped words.
            </p>
          )}
        </section>
      )}
    </div>
  );
}
