import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, BookmarkCheck, Check, Edit3, Flame, HelpCircle, Loader2, Save, Sparkles, Utensils } from 'lucide-react';
import { RecipeStatus, saveRecipe, saveRecording, updateRecipe } from '../api/recipes';
import { useAuth } from '../context/AuthContext';
import { GeneratedRecipe } from '../types/recipe';

export interface RecordingContext {
  jobId: string;
  fileName: string;
  language: string;
  originalTranscript: string;
  correctedTranscript: string;
}

interface GeneratedRecipeResultsProps {
  recipe: GeneratedRecipe;
  onBack: () => void;
  onBackToTranscript?: () => void;
  recordingContext?: RecordingContext | null;
  initialSavedId?: number | null;
  initialStatus?: RecipeStatus;
}

export function GeneratedRecipeResults({
  recipe,
  onBack,
  onBackToTranscript,
  recordingContext,
  initialSavedId = null,
  initialStatus = 'draft',
}: GeneratedRecipeResultsProps) {
  const { isAuthenticated } = useAuth();
  const [ingredients, setIngredients] = useState(recipe.ingredients);
  const [steps, setSteps] = useState(recipe.steps);
  const [isEditing, setIsEditing] = useState(false);
  const [savedId, setSavedId] = useState<number | null>(initialSavedId);
  const [status, setStatus] = useState<RecipeStatus>(initialStatus);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [hasUnsavedEdits, setHasUnsavedEdits] = useState(false);

  const handleQuantityChange = (index: number, newQuantity: string) => {
    setHasUnsavedEdits(true);
    setIngredients((prev) =>
      prev.map((item, i) => (i === index ? { ...item, quantity: newQuantity } : item))
    );
  };

  const handleStepChange = (stepNumber: number, newInstruction: string) => {
    setHasUnsavedEdits(true);
    setSteps((prev) =>
      prev.map((s) => (s.step_number === stepNumber ? { ...s, instruction: newInstruction } : s))
    );
  };

  const handleSaveToKitchen = async () => {
    if (!isAuthenticated) return;
    setIsSaving(true);
    setSaveError(null);
    try {
      let recordingId: number | null = null;
      if (!savedId && recordingContext) {
        const rec = await saveRecording({
          original_filename: recordingContext.fileName,
          original_language: recordingContext.language || recipe.original_language || 'en-IN',
          transcription_job_id: recordingContext.jobId,
          transcription_status: 'COMPLETED',
          original_transcript: recordingContext.originalTranscript,
          corrected_transcript:
            recordingContext.correctedTranscript !== recordingContext.originalTranscript
              ? recordingContext.correctedTranscript
              : null,
        });
        recordingId = rec.id;
      }

      if (savedId) {
        await updateRecipe(savedId, {
          ingredients,
          steps,
          status,
        });
      } else {
        const created = await saveRecipe({
          ...recipe,
          ingredients,
          steps,
          recording_id: recordingId,
          display_language: 'en',
          status,
        });
        setSavedId(created.id);
      }
      setHasUnsavedEdits(false);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Failed to save recipe.');
    } finally {
      setIsSaving(false);
    }
  };

  const metaItems = [
    recipe.servings ? `Servings: ${recipe.servings}` : null,
    recipe.preparation_time ? `Prep: ${recipe.preparation_time}` : null,
    recipe.cooking_time ? `Cook: ${recipe.cooking_time}` : null,
    recipe.original_language ? `Language: ${recipe.original_language}` : null,
  ].filter(Boolean);

  return (
    <div className="mx-auto max-w-4xl space-y-8 py-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#6E503D] hover:text-[#3B2618] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            Home
          </button>
          {onBackToTranscript && (
            <button
              type="button"
              onClick={onBackToTranscript}
              className="text-sm font-medium text-[#6E503D] hover:text-[#3B2618] cursor-pointer"
            >
              View Transcript
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setIsEditing((prev) => !prev)}
            className="inline-flex items-center gap-2 rounded-xl border border-[#3B2618]/20 bg-[#F2E9DC] px-4 py-2 text-sm font-medium text-[#3B2618] hover:bg-[#E8DEC9] cursor-pointer"
          >
            {isEditing ? (
              <>
                <Check className="h-4 w-4 text-[#B85D3B]" />
                Done Editing
              </>
            ) : (
              <>
                <Edit3 className="h-4 w-4 text-[#B85D3B]" />
                Edit Recipe
              </>
            )}
          </button>

          {isAuthenticated ? (
            <div className="flex items-center gap-2">
              <select
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value as RecipeStatus);
                  setHasUnsavedEdits(true);
                }}
                aria-label="Recipe visibility"
                className="rounded-xl border border-[#3B2618]/20 bg-[#FAF6F0] px-3 py-2 text-xs font-medium text-[#3B2618]"
              >
                <option value="draft">Draft</option>
                <option value="private">Private</option>
                <option value="published">Published</option>
              </select>
              <button
                type="button"
                disabled={isSaving}
                onClick={handleSaveToKitchen}
                className="inline-flex items-center gap-2 rounded-xl bg-[#B85D3B] px-4 py-2 text-sm font-semibold text-[#FAF6F0] hover:bg-[#9A4A2D] cursor-pointer disabled:opacity-60"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Saving…
                  </>
                ) : savedId && !hasUnsavedEdits ? (
                  <>
                    <BookmarkCheck className="h-4 w-4" />
                    Saved to My Kitchen
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    {savedId ? 'Save Changes' : 'Save to My Kitchen'}
                  </>
                )}
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="rounded-xl border border-[#B85D3B]/40 bg-[#B85D3B]/10 px-4 py-2 text-xs font-semibold text-[#9A4A2D] hover:bg-[#B85D3B]/20"
            >
              Sign in to save
            </Link>
          )}
        </div>
      </div>

      {!savedId && (
        <div className="rounded-xl border border-[#D49A3A]/30 bg-[#D49A3A]/10 px-4 py-2.5 text-xs text-[#6E503D]">
          Not yet saved to My Kitchen.
        </div>
      )}

      {saveError && (
        <div className="rounded-xl border border-[#B85D3B]/40 bg-[#B85D3B]/10 px-4 py-3 text-sm text-[#9A4A2D]">
          {saveError}
        </div>
      )}

      {/* Header */}
      <header className="rounded-2xl border border-[#3B2618]/10 bg-[#F2E9DC]/70 p-6 sm:p-8 space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#B85D3B]">
          Preserved Family Recipe
        </p>
        <h1
          className="text-3xl sm:text-4xl font-semibold text-[#3B2618]"
          style={{ fontFamily: 'var(--font-serif)' }}
        >
          {recipe.title}
        </h1>
        <p className="text-base text-[#6E503D]">{recipe.description}</p>
        {metaItems.length > 0 && (
          <div className="pt-2 flex flex-wrap items-center gap-3 text-xs text-[#6E503D]">
            {metaItems.map((item, idx) => (
              <span key={item}>
                {idx > 0 && <span className="mr-3">•</span>}
                {item}
              </span>
            ))}
          </div>
        )}
      </header>

      {/* AI Review Notice */}
      <div className="flex items-start gap-3 rounded-xl border border-[#D49A3A]/35 bg-[#D49A3A]/10 px-4 py-3 text-sm text-[#6E503D]">
        <Sparkles className="h-4 w-4 shrink-0 text-[#9A4A2D] mt-0.5" />
        <p>
          Structured from your recording. Use <strong className="text-[#3B2618]">Edit Recipe</strong>{' '}
          above to adjust ingredient quantities or cooking instructions.
        </p>
      </div>

      {/* Ingredients */}
      <section className="rounded-2xl border border-[#3B2618]/10 bg-[#FAF6F0] p-6 sm:p-8 space-y-5">
        <div className="flex items-center gap-2.5">
          <Utensils className="h-5 w-5 text-[#B85D3B]" />
          <h2
            className="text-2xl font-semibold text-[#3B2618]"
            style={{ fontFamily: 'var(--font-serif)' }}
          >
            Ingredients
          </h2>
        </div>

        <ul className="divide-y divide-[#3B2618]/10">
          {ingredients.map((item, index) => {
            const isUnspecified = item.quantity.toLowerCase() === 'unspecified';
            return (
              <li key={`${item.name}-${index}`} className="py-3.5 first:pt-0 last:pb-0 space-y-1">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <span className="font-semibold text-[#3B2618]">{item.name}</span>
                  {isEditing ? (
                    <input
                      type="text"
                      value={item.quantity}
                      onChange={(e) => handleQuantityChange(index, e.target.value)}
                      className="rounded-lg border border-[#3B2618]/25 bg-[#F2E9DC]/50 px-3 py-1 text-sm text-[#3B2618] focus:border-[#B85D3B] focus:outline-none"
                    />
                  ) : (
                    <span
                      className={`text-sm font-medium ${
                        isUnspecified
                          ? 'rounded-md bg-[#D49A3A]/20 px-2 py-0.5 text-[#9A4A2D]'
                          : 'text-[#B85D3B]'
                      }`}
                    >
                      {item.quantity}
                      {item.is_approximate && !isUnspecified ? ' (approx.)' : ''}
                    </span>
                  )}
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

      {/* Cooking Steps */}
      <section className="rounded-2xl border border-[#3B2618]/10 bg-[#FAF6F0] p-6 sm:p-8 space-y-5">
        <h2
          className="text-2xl font-semibold text-[#3B2618]"
          style={{ fontFamily: 'var(--font-serif)' }}
        >
          Cooking Steps
        </h2>

        <ol className="space-y-6">
          {steps.map((step) => (
            <li key={step.step_number} className="flex gap-4">
              <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#B85D3B] text-xs font-semibold text-[#FAF6F0] mt-0.5">
                {step.step_number}
              </span>
              <div className="flex-1 space-y-2">
                {isEditing ? (
                  <textarea
                    value={step.instruction}
                    onChange={(e) => handleStepChange(step.step_number, e.target.value)}
                    rows={3}
                    className="w-full rounded-xl border border-[#3B2618]/25 bg-[#F2E9DC]/50 p-3 text-sm text-[#3B2618] focus:border-[#B85D3B] focus:outline-none"
                  />
                ) : (
                  <p className="text-sm sm:text-base text-[#3B2618] leading-relaxed">
                    {step.instruction}
                  </p>
                )}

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

      {/* Traditional Tips & Uncertain Details */}
      {(recipe.traditional_tips.length > 0 || recipe.uncertain_details.length > 0) && (
        <div className="grid gap-6 md:grid-cols-2">
          {recipe.traditional_tips.length > 0 && (
            <section className="rounded-2xl border border-[#3B2618]/10 bg-[#F2E9DC]/50 p-6 space-y-3">
              <div className="flex items-center gap-2">
                <Flame className="h-5 w-5 text-[#B85D3B]" />
                <h2
                  className="text-xl font-semibold text-[#3B2618]"
                  style={{ fontFamily: 'var(--font-serif)' }}
                >
                  Traditional Tips
                </h2>
              </div>
              <ul className="list-disc pl-5 space-y-2 text-sm text-[#3B2618]">
                {recipe.traditional_tips.map((tip, i) => (
                  <li key={i}>{tip}</li>
                ))}
              </ul>
            </section>
          )}

          {recipe.uncertain_details.length > 0 && (
            <section className="rounded-2xl border border-[#D49A3A]/35 bg-[#D49A3A]/10 p-6 space-y-3">
              <div className="flex items-center gap-2">
                <HelpCircle className="h-5 w-5 text-[#9A4A2D]" />
                <h2
                  className="text-xl font-semibold text-[#3B2618]"
                  style={{ fontFamily: 'var(--font-serif)' }}
                >
                  Uncertain or Missing Details
                </h2>
              </div>
              <ul className="list-disc pl-5 space-y-2 text-sm text-[#6E503D]">
                {recipe.uncertain_details.map((detail, i) => (
                  <li key={i}>{detail}</li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
