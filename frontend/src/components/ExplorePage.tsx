import { FormEvent, useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Globe, Loader2, Search, Utensils } from 'lucide-react';
import { CommunityRecipe, fetchCommunityRecipes } from '../api/community';

export function ExplorePage() {
  const [recipes, setRecipes] = useState<CommunityRecipe[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const [activeSearch, setActiveSearch] = useState('');
  const [languageFilter, setLanguageFilter] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const pageSize = 12;

  const loadFeed = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchCommunityRecipes({
        page,
        pageSize,
        search: activeSearch,
        language: languageFilter,
      });
      setRecipes(data.items);
      setTotal(data.total);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load recipes.');
    } finally {
      setIsLoading(false);
    }
  }, [page, activeSearch, languageFilter]);

  useEffect(() => {
    loadFeed();
  }, [loadFeed]);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    setPage(1);
    setActiveSearch(searchInput);
  };

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div className="mx-auto max-w-5xl space-y-8 py-4">
      <header className="rounded-2xl border border-[#3B2618]/10 bg-[#F2E9DC]/70 p-6 sm:p-8 space-y-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#B85D3B]">
            Community Archive
          </p>
          <h1
            className="text-3xl font-semibold text-[#3B2618]"
            style={{ fontFamily: 'var(--font-serif)' }}
          >
            Explore Family Recipes
          </h1>
          <p className="text-sm text-[#6E503D]">
            Discover traditional recipes preserved and shared by home cooks.
          </p>
        </div>

        <form onSubmit={handleSearch} className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#6E503D]" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search recipes by title..."
              className="w-full rounded-xl border border-[#3B2618]/20 bg-[#FAF6F0] pl-10 pr-4 py-2.5 text-sm text-[#3B2618] focus:border-[#B85D3B] focus:outline-none"
            />
          </div>

          <select
            value={languageFilter}
            onChange={(e) => {
              setPage(1);
              setLanguageFilter(e.target.value);
            }}
            aria-label="Filter by original language"
            className="rounded-xl border border-[#3B2618]/20 bg-[#FAF6F0] px-3.5 py-2.5 text-sm text-[#3B2618]"
          >
            <option value="">All languages</option>
            <option value="en-IN">English (en-IN)</option>
            <option value="hi-IN">Hindi (hi-IN)</option>
          </select>

          <button
            type="submit"
            className="rounded-xl bg-[#B85D3B] px-5 py-2.5 text-sm font-semibold text-[#FAF6F0] hover:bg-[#9A4A2D] cursor-pointer"
          >
            Search
          </button>
        </form>
      </header>

      {error && (
        <div className="rounded-xl border border-[#B85D3B]/40 bg-[#B85D3B]/10 px-4 py-3 text-sm text-[#9A4A2D]">
          {error}
        </div>
      )}

      {isLoading ? (
        <div className="py-16 flex flex-col items-center gap-3 text-sm text-[#6E503D]">
          <Loader2 className="h-6 w-6 animate-spin text-[#B85D3B]" />
          Loading community recipes…
        </div>
      ) : recipes.length === 0 ? (
        <div className="rounded-2xl border border-[#3B2618]/10 bg-[#FAF6F0] p-10 text-center text-sm text-[#6E503D]">
          No published recipes match your search yet.
        </div>
      ) : (
        <>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {recipes.map((recipe) => (
              <div
                key={recipe.id}
                className="flex flex-col justify-between rounded-2xl border border-[#3B2618]/10 bg-[#FAF6F0] overflow-hidden"
              >
                <Link
                  to={`/recipes/${recipe.id}`}
                  className="flex h-32 items-center justify-center bg-[#F2E9DC] text-[#B85D3B]/70 hover:bg-[#E8DEC9] transition-colors"
                >
                  <Utensils className="h-8 w-8" />
                </Link>

                <div className="flex flex-1 flex-col justify-between p-5 space-y-4">
                  <div className="space-y-2">
                    <Link to={`/recipes/${recipe.id}`}>
                      <h2
                        className="text-xl font-semibold text-[#3B2618] hover:text-[#B85D3B]"
                        style={{ fontFamily: 'var(--font-serif)' }}
                      >
                        {recipe.title}
                      </h2>
                    </Link>
                    <p className="line-clamp-3 text-xs leading-relaxed text-[#6E503D]">
                      {recipe.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#3B2618]/10 flex items-center justify-between gap-2 text-xs text-[#6E503D]">
                    <Link
                      to={`/u/${recipe.contributor.username}`}
                      className="font-medium text-[#9A4A2D] hover:underline"
                    >
                      {recipe.contributor.display_name}
                    </Link>
                    <span className="inline-flex items-center gap-1 rounded-md bg-[#F2E9DC] px-2 py-0.5 text-[11px]">
                      <Globe className="h-3 w-3 text-[#B85D3B]" />
                      {recipe.original_language}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="rounded-lg border border-[#3B2618]/20 px-4 py-2 text-xs font-medium text-[#3B2618] disabled:opacity-40 cursor-pointer"
              >
                Previous
              </button>
              <span className="text-xs text-[#6E503D]">
                Page {page} of {totalPages}
              </span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="rounded-lg border border-[#3B2618]/20 px-4 py-2 text-xs font-medium text-[#3B2618] disabled:opacity-40 cursor-pointer"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
