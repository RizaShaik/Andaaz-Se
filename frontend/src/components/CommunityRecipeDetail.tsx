import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Flame, Globe, Loader2, Utensils } from 'lucide-react';
import {
  CommunityRecipe,
  fetchCommunityRecipe,
  RecipeTranslation,
  translateRecipe,
} from '../api/community';
import { useLanguage } from '../context/LanguageContext';

export function CommunityRecipeDetail() {
  const { id } = useParams<{ id: string }>();
  const { t } = useLanguage();
  const [recipe, setRecipe] = useState<CommunityRecipe | null>(null);
  const [translation, setTranslation] = useState<RecipeTranslation | null>(null);
  const [selectedLang, setSelectedLang] = useState<string>('original');
  const [isTranslating, setIsTranslating] = useState(false);
  const [translateError, setTranslateError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const recipeId = Number(id);
    if (!recipeId) {
      setError('Invalid recipe ID.');
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);
    setTranslation(null);
    setSelectedLang('original');
    fetchCommunityRecipe(recipeId)
      .then((data) => setRecipe(data))
      .catch((err) => setError(err instanceof Error ? err.message : 'Recipe not found.'))
      .finally(() => setIsLoading(false));
  }, [id]);

  const handleLanguageChange = async (lang: string) => {
    setSelectedLang(lang);
    setTranslateError(null);
    if (lang === 'original' || !recipe) {
      setTranslation(null);
      return;
    }
    setIsTranslating(true);
    try {
      const res = await translateRecipe(recipe.id, lang);
      setTranslation(res);
    } catch (err) {
      setTranslateError(err instanceof Error ? err.message : 'Translation failed.');
    } finally {
      setIsTranslating(false);
    }
  };

  if (isLoading) {
    return (
      <div className="py-16 flex flex-col items-center gap-3 text-sm text-[#6E503D]">
        <Loader2 className="h-6 w-6 animate-spin text-[#B85D3B]" />
        Loading recipe…
      </div>
    );
  }

  if (error || !recipe) {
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
          {error || 'Published recipe not found.'}
        </div>
      </div>
    );
  }

  const activeTitle = translation ? translation.title : recipe.title;
  const activeDescription = translation ? translation.description : recipe.description;
  const activeIngredients = translation ? translation.ingredients : recipe.ingredients;
  const activeSteps = translation ? translation.steps : recipe.steps;
  const activeTips = translation ? translation.traditional_tips : recipe.traditional_tips;

  return (
    <div className="mx-auto max-w-4xl space-y-8 py-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          to="/explore"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#6E503D] hover:text-[#3B2618]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to {t('nav.explore')}
        </Link>

        <div className="flex items-center gap-2">
          <Globe className="h-4 w-4 text-[#B85D3B]" />
          <label htmlFor="recipe-lang-select" className="text-xs font-medium text-[#6E503D]">
            {t('recipe.translateTo')}:
          </label>
          <select
            id="recipe-lang-select"
            value={selectedLang}
            disabled={isTranslating}
            onChange={(e) => handleLanguageChange(e.target.value)}
            className="rounded-lg border border-[#3B2618]/20 bg-[#FAF6F0] px-2.5 py-1.5 text-xs font-medium text-[#3B2618]"
          >
            <option value="original">{t('recipe.originalOption')}</option>
            <option value="en">English (en)</option>
            <option value="hi">Hindi (hi)</option>
            <option value="es">Spanish (es)</option>
            <option value="fr">French (fr)</option>
          </select>
        </div>
      </div>

      {isTranslating && (
        <div className="flex items-center gap-2 rounded-xl border border-[#3B2618]/10 bg-[#F2E9DC]/60 px-4 py-3 text-xs text-[#6E503D]">
          <Loader2 className="h-4 w-4 animate-spin text-[#B85D3B]" />
          {t('recipe.translating')}
        </div>
      )}

      {translateError && (
        <div className="rounded-xl border border-[#B85D3B]/40 bg-[#B85D3B]/10 px-4 py-3 text-sm text-[#9A4A2D]">
          {translateError}
        </div>
      )}

      <header className="rounded-2xl border border-[#3B2618]/10 bg-[#F2E9DC]/70 p-6 sm:p-8 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#6E503D]">
          <span>
            Shared by{' '}
            <Link
              to={`/u/${recipe.contributor.username}`}
              className="font-semibold text-[#9A4A2D] hover:underline"
            >
              {recipe.contributor.display_name} (@{recipe.contributor.username})
            </Link>
          </span>
          <span>
            {t('recipe.originalLanguage')}: {recipe.original_language}
            {translation ? ` • ${t('recipe.displayLanguage')}: ${translation.target_language}` : ''}
          </span>
        </div>

        <h1
          className="text-3xl sm:text-4xl font-semibold text-[#3B2618]"
          style={{ fontFamily: 'var(--font-serif)' }}
        >
          {activeTitle}
        </h1>
        <p className="text-base leading-relaxed text-[#6E503D]">{activeDescription}</p>
      </header>

      {recipe.heritage_story &&
        (recipe.heritage_story.taught_by ||
          recipe.heritage_story.origin ||
          recipe.heritage_story.occasions ||
          recipe.heritage_story.memory) && (
          <section className="rounded-2xl border border-[#3B2618]/10 bg-[#F2E9DC]/50 p-6 sm:p-8 space-y-2 text-sm text-[#3B2618]">
            <h2
              className="text-2xl font-semibold text-[#3B2618]"
              style={{ fontFamily: 'var(--font-serif)' }}
            >
              Recipe Heritage Story
            </h2>
            {recipe.heritage_story.taught_by && (
              <p>
                <strong className="text-[#9A4A2D]">Taught by:</strong>{' '}
                {recipe.heritage_story.taught_by}
              </p>
            )}
            {recipe.heritage_story.origin && (
              <p>
                <strong className="text-[#9A4A2D]">Origin:</strong> {recipe.heritage_story.origin}
              </p>
            )}
            {recipe.heritage_story.occasions && (
              <p>
                <strong className="text-[#9A4A2D]">Occasions:</strong>{' '}
                {recipe.heritage_story.occasions}
              </p>
            )}
            {recipe.heritage_story.memory && (
              <p className="pt-1 leading-relaxed text-[#6E503D]">{recipe.heritage_story.memory}</p>
            )}
          </section>
        )}

      <section className="rounded-2xl border border-[#3B2618]/10 bg-[#FAF6F0] p-6 sm:p-8 space-y-4">
        <div className="flex items-center gap-2.5">
          <Utensils className="h-5 w-5 text-[#B85D3B]" />
          <h2
            className="text-2xl font-semibold text-[#3B2618]"
            style={{ fontFamily: 'var(--font-serif)' }}
          >
            {t('recipe.ingredients')}
          </h2>
        </div>

        <ul className="divide-y divide-[#3B2618]/10">
          {activeIngredients.map((item, i) => {
            const isUnspecified = item.quantity.toLowerCase() === 'unspecified';
            return (
              <li key={`${item.name}-${i}`} className="py-3 first:pt-0 last:pb-0 space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-[#3B2618]">{item.name}</span>
                  <span className="text-sm font-medium text-[#B85D3B]">
                    {item.quantity}
                    {item.is_approximate && !isUnspecified ? ' (approx.)' : ''}
                  </span>
                </div>
                {item.original_phrase && (
                  <p className="text-xs text-[#6E503D]">
                    Spoken phrase: &ldquo;{item.original_phrase}&rdquo;
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      <section className="rounded-2xl border border-[#3B2618]/10 bg-[#FAF6F0] p-6 sm:p-8 space-y-5">
        <h2
          className="text-2xl font-semibold text-[#3B2618]"
          style={{ fontFamily: 'var(--font-serif)' }}
        >
          {t('recipe.steps')}
        </h2>

        <ol className="space-y-6">
          {activeSteps.map((step) => (
            <li key={step.step_number} className="flex gap-4">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#B85D3B] text-xs font-bold text-[#FAF6F0]">
                {step.step_number}
              </span>
              <div className="flex-1 space-y-2">
                <p className="text-base leading-relaxed text-[#3B2618]">{step.instruction}</p>
                {step.sensory_cue && (
                  <p className="rounded-lg bg-[#F2E9DC]/80 px-3 py-2 text-xs text-[#6E503D]">
                    <strong className="text-[#9A4A2D]">Sensory cue:</strong> {step.sensory_cue}
                  </p>
                )}
                {step.traditional_tip && (
                  <p className="rounded-lg bg-[#D49A3A]/10 px-3 py-2 text-xs text-[#6E503D]">
                    <strong className="text-[#3B2618]">Traditional tip:</strong>{' '}
                    {step.traditional_tip}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ol>
      </section>

      {activeTips.length > 0 && (
        <section className="rounded-2xl border border-[#3B2618]/10 bg-[#F2E9DC]/50 p-6 space-y-3">
          <div className="flex items-center gap-2">
            <Flame className="h-5 w-5 text-[#B85D3B]" />
            <h2
              className="text-xl font-semibold text-[#3B2618]"
              style={{ fontFamily: 'var(--font-serif)' }}
            >
              {t('recipe.tips')}
            </h2>
          </div>
          <ul className="list-disc pl-5 space-y-2 text-sm text-[#3B2618]">
            {activeTips.map((tip, i) => (
              <li key={i}>{tip}</li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
