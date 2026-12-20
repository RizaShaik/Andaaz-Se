import { Recipe } from '../types/recipe';

export const GAJAR_KA_HALWA_DEMO: Recipe = {
  title: 'Gajar ka Halwa',
  subtitle: 'Slow-simmered winter carrot pudding, as explained by Dadi',
  narratorNote:
    'Demonstration preview showing how spoken commentary is structured into a beginner-friendly recipe.',
  servings: '6–8 bowls (approximate)',
  ingredients: [
    {
      name: 'Red winter carrots (Lal Gajar), grated',
      approximateQuantity: 'About 1 kg (8–10 medium carrots)',
      notes: 'Grate medium-fine so they melt into the milk without turning mushy.',
    },
    {
      name: 'Full-fat milk',
      approximateQuantity: '1 litre (roughly 4–5 cups)',
      notes: 'Use whole milk; avoid low-fat so the khoya-like richness develops naturally.',
    },
    {
      name: 'Pure desi ghee',
      approximateQuantity: '3–4 generous tablespoons',
      notes: 'Added in two stages — once at the start, once at the end for shine.',
    },
    {
      name: 'Sugar',
      approximateQuantity: '1 to 1.25 cups (by andaaz, to taste)',
      notes: 'Add only after the milk has mostly reduced.',
    },
    {
      name: 'Green cardamom (Elaichi), freshly crushed',
      approximateQuantity: '5–6 pods',
    },
    {
      name: 'Almonds, cashews & raisins',
      approximateQuantity: 'A small handful of each',
      notes: 'Lightly roasted in a spoon of ghee.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      instruction:
        'Warm 2 tablespoons of ghee in a heavy-bottomed kadhai on medium-low heat. Add the grated carrots and sauté gently until they soften and lose their raw smell.',
      sensoryCue: 'The kitchen will smell sweet and earthy, and the carrots will turn a deeper, glossy orange.',
    },
    {
      stepNumber: 2,
      instruction:
        'Pour in the full-fat milk and bring it to a gentle simmer. Stir every few minutes, scraping the milk solids from the sides of the kadhai back into the mixture.',
      sensoryCue: 'Keep the flame steady so it bubbles softly without scorching the bottom.',
    },
    {
      stepNumber: 3,
      instruction:
        'Once the milk has reduced by almost three-quarters and the mixture looks thick and creamy, add the sugar. The halwa will loosen again as the sugar melts — keep stirring.',
      sensoryCue: 'Watch for the sheen returning as the sugar syrup cooks down.',
    },
    {
      stepNumber: 4,
      instruction:
        'Add the remaining ghee, freshly crushed cardamom, and roasted nuts. Cook for another 5–7 minutes until the halwa leaves the sides of the kadhai.',
      sensoryCue: 'You will hear a soft sizzling sound and see tiny beads of ghee glistening at the edges.',
    },
  ],
  traditionalCues: [
    {
      stage: 'Sautéing carrots',
      cue: 'Raw smell disappears and colour deepens',
      meaning: 'Moisture has begun evaporating, ready for milk.',
    },
    {
      stage: 'Reducing milk',
      cue: 'Milk solids cling to the sides of the kadhai',
      meaning: 'Natural khoya is forming; scrape it back in for richness.',
    },
    {
      stage: 'Finishing',
      cue: 'Halwa pulls away from the pan with a ghee sheen',
      meaning: 'Excess moisture is gone and the halwa is ready to serve.',
    },
  ],
  uncertainMeasurements: [
    {
      phrase: '“Thoda sa ghee aur daal do” (Add a little more ghee)',
      interpretedRange: '1–2 tablespoons',
      context: 'Added at the end for gloss and aroma.',
    },
    {
      phrase: '“Cheeni andaaz se” (Sugar by feel)',
      interpretedRange: '1 to 1.25 cups',
      context: 'Depends on how sweet the winter carrots are.',
    },
    {
      phrase: '“Ek mutthi dry fruits” (A handful of nuts)',
      interpretedRange: 'Roughly 1/3 cup combined',
      context: 'Adjust freely based on preference.',
    },
  ],
};
