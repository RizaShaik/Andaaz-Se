import { useRef, useState } from 'react';
import { ArrowLeft, FileAudio, Mic, Square, Upload } from 'lucide-react';
import { SupportedLanguage, uploadAudioFile } from '../api/transcription';

interface AudioCaptureProps {
  onBack: () => void;
  onUploadComplete: (jobId: string, fileName: string, language: SupportedLanguage) => void;
}

export function AudioCapture({ onBack, onUploadComplete }: AudioCaptureProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [recordError, setRecordError] = useState<string | null>(null);

  const [language, setLanguage] = useState<SupportedLanguage>('en-IN');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setRecordedBlob(null);
      setRecordError(null);
      setUploadError(null);
    }
  };

  const startRecording = async () => {
    setRecordError(null);
    setUploadError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        setRecordedBlob(blob);
        setSelectedFile(null);
        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
    } catch {
      setRecordError(
        'Microphone access was not granted. You can still upload an audio file instead.'
      );
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleUpload = async () => {
    const audioPayload = selectedFile || recordedBlob;
    if (!audioPayload) return;

    const fileName = selectedFile ? selectedFile.name : 'recorded-kitchen-note.webm';
    setIsUploading(true);
    setUploadProgress(0);
    setUploadError(null);

    try {
      const result = await uploadAudioFile(audioPayload, fileName, language, setUploadProgress);
      onUploadComplete(result.job_id, fileName, language);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Failed to upload audio.');
    } finally {
      setIsUploading(false);
    }
  };

  const hasAudio = Boolean(selectedFile || recordedBlob);

  return (
    <div className="mx-auto max-w-2xl space-y-8 py-4">
      <button
        type="button"
        onClick={onBack}
        disabled={isUploading}
        className="inline-flex items-center gap-2 text-sm font-medium text-[#6E503D] hover:text-[#3B2618] cursor-pointer disabled:opacity-50"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to home
      </button>

      <div className="space-y-2">
        <h1
          className="text-3xl font-semibold text-[#3B2618]"
          style={{ fontFamily: 'var(--font-serif)' }}
        >
          Share the Kitchen Story
        </h1>
        <p className="text-sm sm:text-base text-[#6E503D]">
          Upload an existing voice recording or record directly in your browser.
        </p>
      </div>

      {/* Spoken Language Selector */}
      <div className="flex flex-wrap items-center gap-3">
        <label htmlFor="language-select" className="text-sm font-medium text-[#3B2618]">
          Spoken language:
        </label>
        <select
          id="language-select"
          value={language}
          onChange={(e) => setLanguage(e.target.value as SupportedLanguage)}
          disabled={isUploading}
          className="rounded-xl border border-[#3B2618]/20 bg-[#F2E9DC]/70 px-3.5 py-2 text-sm text-[#3B2618] focus:border-[#B85D3B] focus:outline-none"
        >
          <option value="en-IN">English — India (en-IN)</option>
          <option value="hi-IN">Hindi (hi-IN)</option>
          <option value="en-US">English — US (en-US)</option>
          <option value="en-GB">English — UK (en-GB)</option>
          <option value="ta-IN">Tamil (ta-IN)</option>
          <option value="te-IN">Telugu (te-IN)</option>
          <option value="mr-IN">Marathi (mr-IN)</option>
          <option value="es-ES">Spanish (es-ES)</option>
          <option value="fr-FR">French (fr-FR)</option>
        </select>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        {/* Upload Card */}
        <div
          onClick={() => !isUploading && fileInputRef.current?.click()}
          className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#3B2618]/20 bg-[#F2E9DC]/50 p-8 text-center transition-colors hover:border-[#B85D3B] hover:bg-[#F2E9DC] cursor-pointer"
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="audio/*"
            onChange={handleFileChange}
            className="hidden"
          />
          <div className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#B85D3B]/15 text-[#B85D3B]">
            <Upload className="h-6 w-6" />
          </div>
          <p className="font-semibold text-[#3B2618]">Upload Audio File</p>
          <p className="mt-1 text-xs text-[#6E503D]">MP3, WAV, M4A, or WebM (max 50 MB)</p>
        </div>

        {/* Record Card */}
        <div className="flex flex-col items-center justify-center rounded-2xl border border-[#3B2618]/15 bg-[#F2E9DC]/50 p-8 text-center">
          <button
            type="button"
            disabled={isUploading}
            onClick={isRecording ? stopRecording : startRecording}
            className={`mb-3 inline-flex h-12 w-12 items-center justify-center rounded-full transition-colors cursor-pointer disabled:opacity-50 ${
              isRecording
                ? 'bg-[#9A4A2D] text-[#FAF6F0]'
                : 'bg-[#3B2618]/10 text-[#3B2618] hover:bg-[#3B2618]/20'
            }`}
          >
            {isRecording ? <Square className="h-5 w-5" /> : <Mic className="h-6 w-6" />}
          </button>
          <p className="font-semibold text-[#3B2618]">
            {isRecording ? 'Recording… Click to Stop' : 'Record Voice Note'}
          </p>
          <p className="mt-1 text-xs text-[#6E503D]">
            {isRecording ? 'Speak naturally as you cook' : 'Uses your device microphone'}
          </p>
        </div>
      </div>

      {recordError && (
        <div className="rounded-xl border border-[#B85D3B]/30 bg-[#B85D3B]/10 px-4 py-3 text-sm text-[#9A4A2D]">
          {recordError}
        </div>
      )}

      {uploadError && (
        <div className="rounded-xl border border-[#B85D3B]/40 bg-[#B85D3B]/10 px-4 py-3 text-sm text-[#9A4A2D]">
          {uploadError}
        </div>
      )}

      {hasAudio && (
        <div className="space-y-3 rounded-2xl border border-[#3B2618]/15 bg-[#F2E9DC] p-5">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <FileAudio className="h-5 w-5 text-[#B85D3B]" />
              <div>
                <p className="text-sm font-semibold text-[#3B2618]">
                  {selectedFile ? selectedFile.name : 'Recorded kitchen voice note'}
                </p>
                <p className="text-xs text-[#6E503D]">
                  {isUploading ? `Uploading… ${uploadProgress}%` : 'Ready to upload & transcribe'}
                </p>
              </div>
            </div>

            <button
              type="button"
              disabled={isUploading}
              onClick={handleUpload}
              className="w-full sm:w-auto rounded-xl bg-[#B85D3B] px-5 py-2.5 text-sm font-semibold text-[#FAF6F0] hover:bg-[#9A4A2D] cursor-pointer disabled:opacity-60"
            >
              {isUploading ? 'Uploading…' : uploadError ? 'Retry Upload' : 'Upload & Transcribe'}
            </button>
          </div>

          {isUploading && (
            <div className="h-2 w-full overflow-hidden rounded-full bg-[#3B2618]/10">
              <div
                className="h-full bg-[#B85D3B] transition-all duration-200"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
