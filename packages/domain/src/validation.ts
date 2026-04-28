import {
  SessionCommitPayloadSchema,
  SessionDraftPayloadSchema,
  type DraftStatus
} from './types.js';

const REQUIRED_FIELDS = [
  'day_num',
  'date',
  'pain_flag',
  'spine_flag',
  'lifts'
] as const;

type DraftPayload = Record<string, unknown>;

export interface DraftValidationResult {
  status: Extract<DraftStatus, 'ready' | 'needs_clarification'>;
  missing_fields: string[];
  validation_errors: string[];
}

export function validateSessionDraft(input: DraftPayload): DraftValidationResult {
  const missing_fields = REQUIRED_FIELDS.filter((field) => input[field] === undefined);
  const validation_errors = new Set<string>();
  const hasTopLevelRequirements = missing_fields.length === 0;
  const hasLiftData = hasLiftEntries(input.lifts);

  if (!hasLiftData) {
    validation_errors.add('At least one lift entry is required.');
  }

  const draftParsed = SessionDraftPayloadSchema.safeParse(input);
  if (!draftParsed.success) {
    for (const issue of draftParsed.error.issues) {
      validation_errors.add(issue.message);
    }
  }

  if (hasTopLevelRequirements && hasLiftData) {
    const commitParsed = SessionCommitPayloadSchema.safeParse(input);
    if (!commitParsed.success) {
      for (const issue of commitParsed.error.issues) {
        validation_errors.add(issue.message);
      }
    }
  }

  return {
    status: missing_fields.length > 0 || validation_errors.size > 0
      ? 'needs_clarification'
      : 'ready',
    missing_fields,
    validation_errors: [...validation_errors]
  };
}

function hasLiftEntries(value: unknown): boolean {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  return Object.values(value).some((entry) => hasActionableSets(entry));
}

function hasActionableSets(value: unknown): boolean {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const sets = (value as { sets?: unknown }).sets;
  return Array.isArray(sets) && sets.length > 0;
}
