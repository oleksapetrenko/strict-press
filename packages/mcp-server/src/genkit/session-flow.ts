import { googleAI } from '@genkit-ai/googleai';
import { ai } from './client.js';
import {
  NormalizeSessionDraftInputSchema,
  NormalizeSessionDraftOutputSchema,
  type NormalizeSessionDraftInput,
  type NormalizeSessionDraftOutput
} from './flows.js';
import {
  buildDraftNormalizationPrompt,
  buildDraftSystemPrompt,
  GEMINI_DRAFT_MODEL
} from '../chat/gemini.js';

export const normalizeSessionFlow = ai.defineFlow(
  {
    name: 'normalizeSessionFlow',
    inputSchema: NormalizeSessionDraftInputSchema,
    outputSchema: NormalizeSessionDraftOutputSchema
  },
  async (input: NormalizeSessionDraftInput): Promise<NormalizeSessionDraftOutput> => {
    const response = await ai.generate({
      model: googleAI.model(GEMINI_DRAFT_MODEL),
      system: buildDraftSystemPrompt(),
      prompt: buildDraftNormalizationPrompt(input),
      output: { schema: NormalizeSessionDraftOutputSchema }
    });

    if (!response.output) {
      throw new Error('Genkit draft normalization did not return structured output.');
    }

    return response.output;
  }
);
