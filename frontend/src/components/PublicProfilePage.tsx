import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Loader2, User, Utensils } from 'lucide-react';
import { fetchPublicProfile, PublicProfileResponse } from '../api/community';

export function PublicProfilePage() {
  const { username } = useParams<{ username: string }>();
  const [profile, setProfile] = useState<PublicProfileResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!username) {
      setError('Invalid username.');
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);
    fetchPublicProfile(username)
      .then((data) => setProfile(data))
      .catch((err) => setError(err instanceof Error ? err.message : 'Profile not found.'))
      .finally(() => setIsLoading(false));
  }, [username]);

  if (isLoading) {
    return (
      <div className="py-16 flex flex-col items-center gap-3 text-sm text-[#6E503D]">
        <Loader2 className="h-6 w-6 animate-spin text-[#B85D3B]" />
        Loading profile…
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="mx-auto max-w-3xl py-10 space-y-4">
        <Link
          to="/explore"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#6E503D] hover:text-[#3B2618]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Explore
        </Link>
        <div className="rounded-xl border border-[#B85D3B]/40 bg-[#B85D3B]/10 px-4 py-3 text-sm text-[#9A4A2D]">
          {error || 'User not found.'}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8 py-4">
      <Link
        to="/explore"
        className="inline-flex items-center gap-2 text-sm font-medium text-[#6E503D] hover:text-[#3B2618]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Explore
      </Link>

      <header className="rounded-2xl border border-[#3B2618]/10 bg-[#F2E9DC]/70 p-6 sm:p-8 space-y-3">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#B85D3B] text-[#FAF6F0]">
            <User className="h-6 w-6" />
          </span>
          <div>
            <h1
              className="text-3xl font-semibold text-[#3B2618]"
              style={{ fontFamily: 'var(--font-serif)' }}
            >
              {profile.display_name}
            </h1>
            <p className="text-sm text-[#6E503D]">@{profile.username}</p>
          </div>
        </div>
        {profile.bio && <p className="text-sm leading-relaxed text-[#3B2618]">{profile.bio}</p>}
      </header>

      <section className="space-y-4">
        <h2
          className="text-2xl font-semibold text-[#3B2618]"
          style={{ fontFamily: 'var(--font-serif)' }}
        >
          Published Recipes ({profile.recipes.length})
        </h2>

        {profile.recipes.length === 0 ? (
          <div className="rounded-2xl border border-[#3B2618]/10 bg-[#FAF6F0] p-8 text-center text-sm text-[#6E503D]">
            No published recipes yet.
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {profile.recipes.map((recipe) => (
              <Link
                key={recipe.id}
                to={`/recipes/${recipe.id}`}
                className="rounded-2xl border border-[#3B2618]/10 bg-[#FAF6F0] p-5 space-y-2 hover:border-[#B85D3B]/40 transition-colors"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3
                    className="text-lg font-semibold text-[#3B2618]"
                    style={{ fontFamily: 'var(--font-serif)' }}
                  >
                    {recipe.title}
                  </h3>
                  <Utensils className="h-4 w-4 shrink-0 text-[#B85D3B]" />
                </div>
                <p className="line-clamp-2 text-xs text-[#6E503D]">{recipe.description}</p>
                <p className="text-[11px] text-[#9A4A2D]">
                  Original language: {recipe.original_language}
                </p>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
