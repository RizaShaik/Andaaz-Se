import { GeneratedIngredient, GeneratedRecipe, GeneratedStep } from '../types/recipe';
import { getAuthHeaders } from './auth';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';

export interface ContributorInfo {
  id: number;
  username: string;
  display_name: string;
}

export interface CommunityRecipe extends GeneratedRecipe {
  id: number;
  display_language: string;
  created_at: string;
  contributor: ContributorInfo;
}

export interface CommunityFeedResponse {
  items: CommunityRecipe[];
  total: number;
  page: number;
  page_size: number;
}

export interface PublicProfileResponse {
  username: string;
  display_name: string;
  bio: string | null;
  created_at: string;
  recipes: CommunityRecipe[];
}

export async function fetchCommunityRecipes(params: {
  page?: number;
  pageSize?: number;
  search?: string;
  language?: string;
}): Promise<CommunityFeedResponse> {
  const qs = new URLSearchParams();
  if (params.page) qs.set('page', String(params.page));
  if (params.pageSize) qs.set('page_size', String(params.pageSize));
  if (params.search?.trim()) qs.set('search', params.search.trim());
  if (params.language?.trim()) qs.set('language', params.language.trim());

  const response = await fetch(`${API_BASE_URL}/api/community/recipes?${qs.toString()}`);
  if (!response.ok) {
    throw new Error('Failed to load community recipes.');
  }
  return response.json();
}

export async function fetchCommunityRecipe(recipeId: number): Promise<CommunityRecipe> {
  const response = await fetch(`${API_BASE_URL}/api/community/recipes/${recipeId}`);
  if (!response.ok) {
    throw new Error('Published recipe not found.');
  }
  return response.json();
}

export async function fetchPublicProfile(username: string): Promise<PublicProfileResponse> {
  const response = await fetch(`${API_BASE_URL}/api/users/${encodeURIComponent(username)}`);
  if (!response.ok) {
    throw new Error('User profile not found.');
  }
  return response.json();
}

export interface RecipeTranslation {
  id: number;
  recipe_id: number;
  target_language: string;
  title: string;
  description: string;
  ingredients: GeneratedIngredient[];
  steps: GeneratedStep[];
  traditional_tips: string[];
  created_at: string;
  updated_at: string;
}

export async function translateRecipe(
  recipeId: number,
  targetLanguage: string
): Promise<RecipeTranslation> {
  const response = await fetch(`${API_BASE_URL}/api/recipes/${recipeId}/translate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
    body: JSON.stringify({ target_language: targetLanguage }),
  });
  if (!response.ok) {
    let msg = 'Failed to translate recipe.';
    try {
      const data = await response.json();
      if (typeof data?.detail === 'string') msg = data.detail;
    } catch {
      // ignore
    }
    throw new Error(msg);
  }
  return response.json();
}
