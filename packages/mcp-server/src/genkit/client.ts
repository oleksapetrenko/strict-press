import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/googleai';
import { GEMINI_DRAFT_MODEL } from '../chat/gemini.js';

export const ai = genkit({
  plugins: [googleAI()],
  model: googleAI.model(GEMINI_DRAFT_MODEL)
});
