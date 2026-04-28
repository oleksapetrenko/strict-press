import type { DraftValidationResult, SessionDraftPayload } from '@strict-press/domain';
import type { ChatMessage } from './adapter.js';

export const GEMINI_DRAFT_MODEL = 'gemini-2.5-flash';
export const DRAFT_PROMPT_VERSION = 'draft-v1';

export function buildDraftSystemPrompt(): string {
  return [
    'You normalize athlete chat into a structured training-session draft for Strict Press.',
    'Do not call tools, do not describe tool usage, and do not claim that data has already been committed.',
    'Return structured output only through the provided schema.',
    'Infer values only when the conversation supports them.',
    'Leave unknown fields unset instead of guessing.',
    'Use canonical English lift IDs in normalized_payload.lifts keys.',
    'Set requires_review to true when any mapping, date, day number, set details, or pain metadata is ambiguous.',
    'assistant_response must reflect the actual draft state: summarize what was captured or ask for the missing details without implying commit.'
  ].join(' ');
}

export function buildDraftNormalizationPrompt({
  history,
  message
}: {
  history: ChatMessage[];
  message: string;
}): string {
  const transcript = [...history, { role: 'user' as const, content: message }]
    .map((entry, index) => `${index + 1}. ${entry.role}: ${entry.content}`)
    .join('\n');

  return [
    'Normalize the athlete conversation into a training-session draft.',
    'Return only structured data that matches the provided schema.',
    'Infer session fields from the conversation when they are explicit.',
    'Leave fields unset when the conversation does not support them.',
    'Map lift names to canonical English IDs such as back_squat, bench_press, deadlift, press, strict_press, front_squat, romanian_deadlift, barbell_row.',
    'Keep raw wording nuances in notes or symptom_notes when useful.',
    'Set requires_review to true when lift mapping, set details, dates, or day numbers are ambiguous.',
    'Write assistant_response as a brief coach-style reply that either summarizes the saved draft or asks for the missing details.',
    '',
    'Conversation transcript:',
    transcript
  ].join('\n');
}

export function buildDraftAssistantMessage({
  modelMessage,
  validation
}: {
  modelMessage: string;
  validation: DraftValidationResult;
}): string {
  const normalized = modelMessage.trim();

  if (validation.status === 'ready') {
    return normalized.length > 0
      ? `I saved a session draft for review. It is ready to commit.\n\n${normalized}`
      : 'I saved a session draft for review. It is ready to commit.';
  }

  const details = [
    validation.missing_fields.length > 0
      ? `missing: ${validation.missing_fields.join(', ')}`
      : null,
    validation.validation_errors.length > 0
      ? `issues: ${validation.validation_errors.join('; ')}`
      : null
  ].filter(Boolean);

  const lead = details.length > 0
    ? `I saved a draft, but I still need clarification on ${details.join(' | ')}.`
    : 'I saved a draft, but I still need a bit more detail before it is ready.';

  return lead;
}

export function collectRawInputs(history: ChatMessage[], message: string): string[] {
  return [...history, { role: 'user' as const, content: message }]
    .filter((entry) => entry.role === 'user')
    .map((entry) => entry.content.trim())
    .filter((entry) => entry.length > 0)
    .slice(-10);
}

export function summarizeDraftPayload(payload: SessionDraftPayload): string[] {
  const summary: string[] = [];

  if (payload.day_num !== undefined) {
    summary.push(`day ${payload.day_num}`);
  }

  if (payload.date) {
    summary.push(payload.date);
  }

  const liftCount = payload.lifts ? Object.keys(payload.lifts).length : 0;
  if (liftCount > 0) {
    summary.push(`${liftCount} lift${liftCount === 1 ? '' : 's'}`);
  }

  return summary;
}
