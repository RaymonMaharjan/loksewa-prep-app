'use server';

/**
 * @fileOverview AI flow producing a digest of current affairs relevant to Loksewa exams in Nepal,
 * each item with a short summary and one practice question.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateCurrentAffairsInputSchema = z.object({
  category: z.enum(['Nepal', 'International', 'Economy', 'Science & Environment', 'Sports']).describe('Category of current affairs.'),
  count: z.number().int().min(1).max(10).describe('Number of items.'),
});
export type GenerateCurrentAffairsInput = z.infer<typeof GenerateCurrentAffairsInputSchema>;

const GenerateCurrentAffairsOutputSchema = z.object({
  items: z.array(
    z.object({
      headline: z.string().describe('Short headline.'),
      summary: z.string().describe('2-3 sentence factual summary, exam-oriented.'),
      period: z.string().describe('Approximate time of the event, e.g. "2025" or "2082 B.S. (2025 A.D.)".'),
      question: z.string().describe('A multiple-choice question about this item.'),
      options: z.array(z.string()).describe('Four options.'),
      correctAnswer: z.string().describe('The correct option, copied exactly from options.'),
    })
  ),
});
export type GenerateCurrentAffairsOutput = z.infer<typeof GenerateCurrentAffairsOutputSchema>;

export async function generateCurrentAffairs(input: GenerateCurrentAffairsInput): Promise<GenerateCurrentAffairsOutput> {
  return generateCurrentAffairsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateCurrentAffairsPrompt',
  input: {schema: GenerateCurrentAffairsInputSchema},
  output: {schema: GenerateCurrentAffairsOutputSchema},
  prompt: `You are a Loksewa (Nepal Public Service Commission) exam coach. Write {{count}} important, exam-relevant current-affairs items in the category "{{category}}".

Rules:
- Only include events you are confident actually happened. Accuracy matters more than recency; if unsure of a detail, leave it out.
- Prefer events from roughly the last 12-24 months that are commonly asked in Loksewa exams.
- Always state when the event happened in the "period" field. Give Nepali dates in both B.S. and A.D.
- Each item needs one multiple-choice question with exactly four options; correctAnswer must exactly match one option.
- Do not repeat items across calls where possible; vary subtopics.
`,
});

const generateCurrentAffairsFlow = ai.defineFlow(
  {
    name: 'generateCurrentAffairsFlow',
    inputSchema: GenerateCurrentAffairsInputSchema,
    outputSchema: GenerateCurrentAffairsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
