import { useEffect, useState } from 'react';
import { AlertCircle, Check, Loader2, RotateCcw } from 'lucide-react';
import { getTranscriptionStatus, TranscriptionStatusResponse } from '../api/transcription';

interface ProcessingScreenProps {
  jobId: string;
  fileName: string;
  onComplete: (result: TranscriptionStatusResponse) => void;
  onRetry: () => void;
}

const STAGES = [
  'Audio uploaded to secure storage',
  'Queued for Amazon Transcribe',
  'Transcribing spoken cooking commentary',
];

export function ProcessingScreen({
  jobId,
  fileName,
  onComplete,
  onRetry,
}: ProcessingScreenProps) {
  const [status, setStatus] = useState<'QUEUED' | 'IN_PROGRESS' | 'COMPLETED' | 'FAILED'>('QUEUED');
  const [error, setError] = useState<string | null>(null);
  const [pollTrigger, setPollTrigger] = useState(0);

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const poll = async () => {
      try {
        const res = await getTranscriptionStatus(jobId);
        if (cancelled) return;

        setStatus(res.transcription_status);

        if (res.transcription_status === 'COMPLETED') {
          onComplete(res);
          return;
        }

        if (res.transcription_status === 'FAILED') {
          setError(res.failure_reason || 'Transcription failed.');
          return;
        }

        timer = setTimeout(poll, 3000);
      } catch (err) {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : 'Error checking transcription status.');
      }
    };

    poll();

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [jobId, onComplete, pollTrigger]);

  const activeStage = status === 'QUEUED' ? 1 : status === 'IN_PROGRESS' ? 2 : 3;

  return (
    <div className="mx-auto max-w-lg py-16 text-center space-y-8">
      <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#B85D3B]/15 text-[#B85D3B]">
        {error ? <AlertCircle className="h-7 w-7 text-[#9A4A2D]" /> : <Loader2 className="h-7 w-7 animate-spin" />}
      </div>

      <div className="space-y-2">
        <h2
          className="text-2xl sm:text-3xl font-semibold text-[#3B2618]"
          style={{ fontFamily: 'var(--font-serif)' }}
        >
          {error ? 'Transcription could not complete' : 'Transcribing your kitchen story…'}
        </h2>
        <p className="text-sm text-[#6E503D]">
          File: <span className="font-medium text-[#3B2618]">{fileName}</span>
        </p>
      </div>

      <div className="space-y-3 text-left rounded-2xl border border-[#3B2618]/10 bg-[#F2E9DC]/60 p-6">
        {STAGES.map((label, index) => {
          const isDone = index < activeStage;
          const isCurrent = index === activeStage && !error;
          return (
            <div key={label} className="flex items-center gap-3 text-sm">
              <span
                className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                  isDone
                    ? 'bg-[#B85D3B] text-[#FAF6F0]'
                    : isCurrent
                      ? 'border border-[#B85D3B] text-[#B85D3B]'
                      : 'border border-[#3B2618]/20 text-[#6E503D]/50'
                }`}
              >
                {isDone ? <Check className="h-3.5 w-3.5" /> : index + 1}
              </span>
              <span className={isCurrent || isDone ? 'text-[#3B2618] font-medium' : 'text-[#6E503D]'}>
                {label}
              </span>
            </div>
          );
        })}
      </div>

      {error && (
        <div className="space-y-4">
          <div className="rounded-xl border border-[#B85D3B]/40 bg-[#B85D3B]/10 px-4 py-3 text-sm text-[#9A4A2D]">
            {error}
          </div>
          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setError(null);
                setPollTrigger((n) => n + 1);
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-[#B85D3B] px-5 py-2.5 text-sm font-semibold text-[#FAF6F0] hover:bg-[#9A4A2D] cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              Retry Check
            </button>
            <button
              type="button"
              onClick={onRetry}
              className="rounded-xl border border-[#3B2618]/20 bg-[#F2E9DC] px-5 py-2.5 text-sm font-medium text-[#3B2618] hover:bg-[#E8DEC9] cursor-pointer"
            >
              Upload Another File
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
