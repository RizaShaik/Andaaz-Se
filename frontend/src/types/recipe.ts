export interface Ingredient {
  name: string;
  approximateQuantity: string;
  notes?: string;
}

export interface CookingStep {
  stepNumber: number;
  instruction: string;
  sensoryCue?: string;
}

export interface TraditionalCue {
  stage: string;
  cue: string;
  meaning: string;
}

export interface UncertainMeasurement {
  phrase: string;
  interpretedRange: string;
  context: string;
}

export interface Recipe {
  title: string;
  subtitle: string;
  narratorNote: string;
  servings: string;
  ingredients: Ingredient[];
  steps: CookingStep[];
  traditionalCues: TraditionalCue[];
  uncertainMeasurements: UncertainMeasurement[];
}

export interface GeneratedIngredient {
  name: string;
  quantity: string;
  is_approximate: boolean;
  original_phrase: string;
}

export interface GeneratedStep {
  step_number: number;
  instruction: string;
  sensory_cue: string;
  traditional_tip: string;
}

export interface HeritageStory {
  taught_by?: string | null;
  origin?: string | null;
  occasions?: string | null;
  memory?: string | null;
}

export interface GeneratedRecipe {
  title: string;
  description: string;
  servings: string | null;
  preparation_time: string | null;
  cooking_time: string | null;
  ingredients: GeneratedIngredient[];
  steps: GeneratedStep[];
  traditional_tips: string[];
  uncertain_details: string[];
  original_language: string;
  heritage_story?: HeritageStory | null;
}
