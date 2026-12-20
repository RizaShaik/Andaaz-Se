import { GeneratedRecipe } from '../types/recipe';
import { getAuthHeaders } from './auth';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';

export type RecipeStatus = 'draft' | 'private' | 'published';

export interface SavedRecording {
  id: number;
  user_id: number;
  s3_object_key: string;
  original_filename: string;
  original_language: string;
  transcription_job_id: string;
  transcription_status: string;
  original_transcript: string;
  corrected_transcript: string | null;
  created_at: string;
  updated_at: string;
}

export interface SavedRecipe extends GeneratedRecipe {
  id: number;
  user_id: number;
  recording_id: number | null;
  display_language: string;
  status: RecipeStatus;
  created_at: string;
  updated_at: string;
}

export interface MyKitchenResponse {
  recordings: SavedRecording[];
  recipes: SavedRecipe[];
}

export interface SaveRecordingPayload {
  s3_object_key?: string;
  original_filename: string;
  original_language: string;
  transcription_job_id: string;
  transcription_status?: string;
  original_transcript: string;
  corrected_transcript?: string | null;
}

export interface SaveRecipePayload extends GeneratedRecipe {
  recording_id?: number | null;
  display_language?: string;
  status?: RecipeStatus;
}

async function parseError(response: Response, fallback: string): Promise<string> {
  try {
    const data = await response.json();
    if (typeof data?.detail === 'string') return data.detail;
  } catch {
    // ignore
  }
  return fallback;
}

export async function saveRecording(payload: SaveRecordingPayload): Promise<SavedRecording> {
  const response = await fetch(`${API_BASE_URL}/api/recordings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    throw new Error(await parseError(response, 'Failed to save recording.'));
  }
  return response.json();
}

export async function saveRecipe(payload: SaveRecipePayload): Promise<SavedRecipe> {
  const response = await fetch(`${API_BASE_URL}/api/recipes`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    throw new Error(await parseError(response, 'Failed to save recipe.'));
  }
  return response.json();
}

export async function updateRecipe(
  recipeId: number,
  payload: Partial<SaveRecipePayload>
): Promise<SavedRecipe> {
  const response = await fetch(`${API_BASE_URL}/api/recipes/${recipeId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    throw new Error(await parseError(response, 'Failed to update recipe.'));
  }
  return response.json();
}

export async function deleteRecipe(recipeId: number): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/api/recipes/${recipeId}`, {
    method: 'DELETE',
    headers: { ...getAuthHeaders() },
  });
  if (!response.ok) {
    throw new Error(await parseError(response, 'Failed to delete recipe.'));
  }
}

export async function fetchMyKitchen(): Promise<MyKitchenResponse> {
  const response = await fetch(`${API_BASE_URL}/api/my-kitchen`, {
    headers: { ...getAuthHeaders() },
  });
  if (!response.ok) {
    throw new Error(await parseError(response, 'Failed to load My Kitchen.'));
  }
  return response.json();
}
