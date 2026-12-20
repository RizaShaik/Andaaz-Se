import { useState } from 'react';
import { ArrowLeft, Check, Edit3, Flame, HelpCircle, Sparkles, Utensils } from 'lucide-react';
import { Recipe } from '../types/recipe';

interface RecipeResultsProps {
  recipe: Recipe;
  onBack: () => void;
}

export function RecipeResults({ recipe, onBack }: RecipeResultsProps) {
  const [steps, setSteps] = useState(recipe.steps);
  const [isEditing, setIsEditing] = useState(false);

  const handleStepChange = (stepNumber: number, newText: string) => {
    setSteps((prev) =>
      prev.map((s) => (s.stepNumber === stepNumber ? { ...s, instruction: newText } : s))
    );
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8 py-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#6E503D] hover:text-[#3B2618] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to home
        </button>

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
              Edit Instructions
            </>
          )}
        </button>
      </div>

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
        <p className="text-base text-[#6E503D]">{recipe.subtitle}</p>
        <div className="pt-2 flex flex-wrap items-center gap-4 text-xs text-[#6E503D]">
          <span>Servings: {recipe.servings}</span>
          <span>•</span>
          <span>{recipe.narratorNote}</span>
        </div>
      </header>

      {/* AI Review Notice */}
      <div className="flex items-start gap-3 rounded-xl border border-[#D49A3A]/35 bg-[#D49A3A]/10 px-4 py-3 text-sm text-[#6E503D]">
        <Sparkles className="h-4 w-4 shrink-0 text-[#9A4A2D] mt-0.5" />
        <p>
          These instructions were structured from spoken commentary. You can review and edit any
          step using the <strong className="text-[#3B2618]">Edit Instructions</strong> button above.
        </p>
      </div>

      {/* Ingredients & Approximate Quantities */}
      <section className="rounded-2xl border border-[#3B2618]/10 bg-[#FAF6F0] p-6 sm:p-8 space-y-5">
        <div className="flex items-center gap-2.5">
          <Utensils className="h-5 w-5 text-[#B85D3B]" />
          <h2
            className="text-2xl font-semibold text-[#3B2618]"
            style={{ fontFamily: 'var(--font-serif)' }}
          >
            Ingredients &amp; Approximate Quantities
          </h2>
        </div>

        <ul className="divide-y divide-[#3B2618]/10">
          {recipe.ingredients.map((item) => (
            <li key={item.name} className="py-3.5 first:pt-0 last:pb-0">
              <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1">
                <span className="font-semibold text-[#3B2618]">{item.name}</span>
                <span className="text-sm font-medium text-[#B85D3B]">
                  {item.approximateQuantity}
                </span>
              </div>
              {item.notes && <p className="mt-1 text-xs text-[#6E503D]">{item.notes}</p>}
            </li>
          ))}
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
            <li key={step.stepNumber} className="flex gap-4">
              <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#B85D3B] text-xs font-semibold text-[#FAF6F0] mt-0.5">
                {step.stepNumber}
              </span>
              <div className="flex-1 space-y-2">
                {isEditing ? (
                  <textarea
                    value={step.instruction}
                    onChange={(e) => handleStepChange(step.stepNumber, e.target.value)}
                    rows={3}
                    className="w-full rounded-xl border border-[#3B2618]/25 bg-[#F2E9DC]/50 p-3 text-sm text-[#3B2618] focus:border-[#B85D3B] focus:outline-none"
                  />
                ) : (
                  <p className="text-sm sm:text-base text-[#3B2618] leading-relaxed">
                    {step.instruction}
                  </p>
                )}

                {step.sensoryCue && (
                  <p className="rounded-lg bg-[#F2E9DC]/80 px-3 py-2 text-xs text-[#6E503D]">
                    <strong className="text-[#9A4A2D]">Sensory cue:</strong> {step.sensoryCue}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Traditional Cooking Cues & Uncertain Measurements */}
      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-2xl border border-[#3B2618]/10 bg-[#F2E9DC]/50 p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Flame className="h-5 w-5 text-[#B85D3B]" />
            <h2
              className="text-xl font-semibold text-[#3B2618]"
              style={{ fontFamily: 'var(--font-serif)' }}
            >
              Traditional Cooking Cues
            </h2>
          </div>
          <div className="space-y-4">
            {recipe.traditionalCues.map((item) => (
              <div key={item.stage} className="space-y-1">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#9A4A2D]">
                  {item.stage}
                </p>
                <p className="text-sm font-medium text-[#3B2618]">{item.cue}</p>
                <p className="text-xs text-[#6E503D]">{item.meaning}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-[#3B2618]/10 bg-[#F2E9DC]/50 p-6 space-y-4">
          <div className="flex items-center gap-2">
            <HelpCircle className="h-5 w-5 text-[#B85D3B]" />
            <h2
              className="text-xl font-semibold text-[#3B2618]"
              style={{ fontFamily: 'var(--font-serif)' }}
            >
              Uncertain Measurements
            </h2>
          </div>
          <div className="space-y-4">
            {recipe.uncertainMeasurements.map((item) => (
              <div key={item.phrase} className="space-y-1">
                <p className="text-sm font-medium text-[#3B2618]">{item.phrase}</p>
                <p className="text-xs font-semibold text-[#B85D3B]">
                  Suggested range: {item.interpretedRange}
                </p>
                <p className="text-xs text-[#6E503D]">{item.context}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
