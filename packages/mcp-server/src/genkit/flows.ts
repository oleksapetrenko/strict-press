import { z } from 'genkit';
import { SessionDraftPayloadSchema } from '@strict-press/domain';

export const ChatHistoryEntrySchema = z.object({
  role: z.enum(['user', 'assistant']),
  content: z.string().min(1)
});

export const NormalizeSessionDraftInputSchema = z.object({
  history: z.array(ChatHistoryEntrySchema).default([]),
  message: z.string().min(1)
});

export const NormalizeSessionDraftOutputSchema = z.object({
  normalized_payload: SessionDraftPayloadSchema,
  assistant_response: z.string(),
  confidence: z.number().min(0).max(1),
  requires_review: z.boolean()
});

export type NormalizeSessionDraftInput = z.infer<typeof NormalizeSessionDraftInputSchema>;
export type NormalizeSessionDraftOutput = z.infer<typeof NormalizeSessionDraftOutputSchema>;
