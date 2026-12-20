import { useCallback, useEffect, useState } from 'react';
import { BookOpen, Loader2, Mic, Plus, Trash2 } from 'lucide-react';
import {
  deleteRecipe,
  fetchMyKitchen,
  RecipeStatus,
  SavedRecipe,
  SavedRecording,
  updateRecipe,
} from '../api/recipes';

interface MyKitchenProps {
  onOpenRecipe: (recipe: SavedRecipe) => void;
  onPreserveNew: () => void;
}

const STATUS_BADGE: Record<RecipeStatus, string> = {
  draft: 'bg-[#D49A3A]/20 text-[#9A4A2D]',
  private: 'bg-[#3B2618]/10 text-[#3B2618]',
  published: 'bg-[#5A7D5C]/20 text-[#3D5A3F]',
};

export function MyKitchen({ onOpenRecipe, onPreserveNew }: MyKitchenProps) {
  const [recipes, setRecipes] = useState<SavedRecipe[]>([]);
  const [recordings, setRecordings] = useState<SavedRecording[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);

  const loadKitchen = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchMyKitchen();
      setRecipes(data.recipes);
      setRecordings(data.recordings);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load My Kitchen.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadKitchen();
  }, [loadKitchen]);

  const handleStatusChange = async (recipeId: number, status: RecipeStatus) => {
    setBusyId(recipeId);
    try {
      const updated = await updateRecipe(recipeId, { status });
      setRecipes((prev) => prev.map((r) => (r.id === recipeId ? updated : r)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update status.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (recipeId: number) => {
    setBusyId(recipeId);
    try {
      await deleteRecipe(recipeId);
      setRecipes((prev) => prev.filter((r) => r.id !== recipeId));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete recipe.');
    } finally {
      setBusyId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="py-16 flex flex-col items-center gap-3 text-sm text-[#6E503D]">
        <Loader2 className="h-6 w-6 animate-spin text-[#B85D3B]" />
        Loading your kitchen…
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8 py-4">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#3B2618]/10 bg-[#F2E9DC]/70 p-6 sm:p-8">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#B85D3B]">
            Personal Archive
          </p>
          <h1
            className="text-3xl font-semibold text-[#3B2618]"
            style={{ fontFamily: 'var(--font-serif)' }}
          >
            My Kitchen
          </h1>
          <p className="text-sm text-[#6E503D]">
            Your saved family recipes, audio recordings, and transcripts.
          </p>
        </div>

        <button
          type="button"
          onClick={onPreserveNew}
          className="inline-flex items-center gap-2 rounded-xl bg-[#B85D3B] px-5 py-2.5 text-sm font-semibold text-[#FAF6F0] hover:bg-[#9A4A2D] cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Preserve a Recipe
        </button>
      </header>

      {error && (
        <div className="rounded-xl border border-[#B85D3B]/40 bg-[#B85D3B]/10 px-4 py-3 text-sm text-[#9A4A2D]">
          {error}
        </div>
      )}

      {/* Saved Recipes */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-[#B85D3B]" />
          <h2
            className="text-2xl font-semibold text-[#3B2618]"
            style={{ fontFamily: 'var(--font-serif)' }}
          >
            Saved Recipes ({recipes.length})
          </h2>
        </div>

        {recipes.length === 0 ? (
          <div className="rounded-2xl border border-[#3B2618]/10 bg-[#FAF6F0] p-8 text-center text-sm text-[#6E503D]">
            You haven&apos;t saved any recipes yet. Record or upload a dish to get started.
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {recipes.map((recipe) => (
              <div
                key={recipe.id}
                className="flex flex-col justify-between rounded-2xl border border-[#3B2618]/10 bg-[#FAF6F0] p-5 space-y-4"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <h3
                      className="text-lg font-semibold text-[#3B2618]"
                      style={{ fontFamily: 'var(--font-serif)' }}
                    >
                      {recipe.title}
                    </h3>
                    <span
                      className={`shrink-0 rounded-md px-2 py-0.5 text-xs font-medium capitalize ${
                        STATUS_BADGE[recipe.status] || STATUS_BADGE.draft
                      }`}
                    >
                      {recipe.status}
                    </span>
                  </div>
                  <p className="line-clamp-2 text-xs text-[#6E503D]">{recipe.description}</p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#3B2618]/10">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenRecipe(recipe)}
                      className="rounded-lg bg-[#B85D3B]/10 px-3 py-1.5 text-xs font-semibold text-[#9A4A2D] hover:bg-[#B85D3B]/20 cursor-pointer"
                    >
                      Open
                    </button>
                    <select
                      value={recipe.status}
                      disabled={busyId === recipe.id}
                      onChange={(e) =>
                        handleStatusChange(recipe.id, e.target.value as RecipeStatus)
                      }
                      aria-label="Recipe status"
                      className="rounded-lg border border-[#3B2618]/20 bg-[#F2E9DC]/50 px-2 py-1 text-xs text-[#3B2618]"
                    >
                      <option value="draft">Draft</option>
                      <option value="private">Private</option>
                      <option value="published">Published</option>
                    </select>
                  </div>

                  <button
                    type="button"
                    disabled={busyId === recipe.id}
                    onClick={() => handleDelete(recipe.id)}
                    aria-label={`Delete ${recipe.title}`}
                    className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs text-[#6E503D] hover:bg-[#B85D3B]/10 hover:text-[#9A4A2D] cursor-pointer disabled:opacity-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Saved Recordings & Transcripts */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Mic className="h-5 w-5 text-[#B85D3B]" />
          <h2
            className="text-2xl font-semibold text-[#3B2618]"
            style={{ fontFamily: 'var(--font-serif)' }}
          >
            Saved Recordings ({recordings.length})
          </h2>
        </div>

        {recordings.length === 0 ? (
          <div className="rounded-2xl border border-[#3B2618]/10 bg-[#FAF6F0] p-8 text-center text-sm text-[#6E503D]">
            No recordings saved yet.
          </div>
        ) : (
          <div className="space-y-3">
            {recordings.map((rec) => (
              <div
                key={rec.id}
                className="rounded-2xl border border-[#3B2618]/10 bg-[#FAF6F0] p-5 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-sm text-[#3B2618]">
                    {rec.original_filename}
                  </span>
                  <span className="text-xs text-[#6E503D]">
                    {rec.original_language} • {rec.transcription_status}
                  </span>
                </div>
                <p className="line-clamp-2 text-xs text-[#6E503D]">
                  {rec.corrected_transcript || rec.original_transcript}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
