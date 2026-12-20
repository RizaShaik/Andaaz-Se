import { GeneratedRecipe } from '../types/recipe';
import { getAuthHeaders } from './auth';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, '') || 'http://localhost:8000';

export type SupportedLanguage =
  | 'en-IN'
  | 'hi-IN'
  | 'en-US'
  | 'en-GB'
  | 'ta-IN'
  | 'te-IN'
  | 'mr-IN'
  | 'es-ES'
  | 'fr-FR';

export interface UploadAudioResponse {
  status: string;
  job_id: string;
  language: SupportedLanguage;
  transcription_status: 'QUEUED';
}

export interface WordTimestamp {
  word: string;
  start_time: string;
  end_time: string;
}

export interface TranscriptionStatusResponse {
  job_id: string;
  transcription_status: 'QUEUED' | 'IN_PROGRESS' | 'COMPLETED' | 'FAILED';
  language?: string;
  transcript?: string;
  timestamps?: WordTimestamp[];
  failure_reason?: string;
}

export function uploadAudioFile(
  file: File | Blob,
  fileName: string,
  language: SupportedLanguage,
  onProgress: (percent: number) => void
): Promise<UploadAudioResponse> {
  return new Promise((resolve, reject) => {
    const formData = new FormData();
    formData.append('file', file, fileName);
    formData.append('language', language);

    const xhr = new XMLHttpRequest();
    xhr.open('POST', `${API_BASE_URL}/api/audio/upload`);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };

    xhr.onload = () => {
      try {
        const data = JSON.parse(xhr.responseText);
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve(data as UploadAudioResponse);
        } else {
          reject(new Error(data.detail || `Upload failed (${xhr.status})`));
        }
      } catch {
        reject(new Error(`Upload failed (${xhr.status})`));
      }
    };

    xhr.onerror = () => {
      reject(new Error('Network error while uploading audio. Is the backend running?'));
    };

    xhr.send(formData);
  });
}

export async function getTranscriptionStatus(
  jobId: string
): Promise<TranscriptionStatusResponse> {
  const response = await fetch(`${API_BASE_URL}/api/transcription/${encodeURIComponent(jobId)}`, {
    headers: { ...getAuthHeaders() },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.detail || `Failed to check transcription status (${response.status})`);
  }
  return data as TranscriptionStatusResponse;
}

export async function generateRecipeFromTranscript(
  transcript: string,
  language?: string
): Promise<GeneratedRecipe> {
  const response = await fetch(`${API_BASE_URL}/api/recipes/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
    body: JSON.stringify({ transcript, language }),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.detail || `Failed to generate recipe (${response.status})`);
  }
  return data as GeneratedRecipe;
}
