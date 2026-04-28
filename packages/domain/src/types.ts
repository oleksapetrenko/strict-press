import { z } from 'zod';
import { LIFT_VARIANTS, SCHEME_TYPES } from '@strict-press/types';

export const LiftSetSchema = z.object({
  weight_kg: z.number().min(0),
  reps: z.number().int().min(0)
});

export const DraftSessionLiftEntrySchema = z.object({
  sets: z.array(LiftSetSchema.partial()).min(1).optional(),
  pain_noted: z.boolean().optional(),
  override: z.boolean().optional(),
  scheme: z.enum(SCHEME_TYPES).optional(),
  scheme_params: z.object({
    interval_sec: z.number().optional(),
    time_cap_sec: z.number().optional(),
    rounds: z.number().optional(),
    target_reps: z.array(z.number()).optional()
  }).optional(),
  variant: z.enum(LIFT_VARIANTS).optional(),
  weight_kg: z.number().nullable().optional()
});

export const CommitSessionLiftEntrySchema = z.object({
  sets: z.array(LiftSetSchema).min(1),
  pain_noted: z.boolean().optional(),
  override: z.boolean().optional(),
  scheme: z.enum(SCHEME_TYPES).optional(),
  scheme_params: z.object({
    interval_sec: z.number().optional(),
    time_cap_sec: z.number().optional(),
    rounds: z.number().optional(),
    target_reps: z.array(z.number()).optional()
  }).optional(),
  variant: z.enum(LIFT_VARIANTS).optional(),
  weight_kg: z.number().nullable().optional()
});

export const DraftProgramRefSchema = z.object({
  program_id: z.string().min(1).optional(),
  week_num: z.number().int().min(1).optional()
});

export const CommitProgramRefSchema = z.object({
  program_id: z.string().min(1),
  week_num: z.number().int().min(1)
});

export const SessionDraftPayloadSchema = z.object({
  day_num: z.number().int().min(1).optional(),
  date: z.string().date().optional(),
  warmup: z.string().optional(),
  wod: z.string().optional(),
  notes: z.string().optional(),
  pain_flag: z.boolean().optional(),
  spine_flag: z.boolean().optional(),
  symptom_notes: z.string().optional(),
  program_ref: DraftProgramRefSchema.optional(),
  lifts: z.record(z.string(), DraftSessionLiftEntrySchema).optional(),
  force_overwrite: z.boolean().optional()
});

export const SessionCommitPayloadSchema = z.object({
  day_num: z.number().int().min(1),
  date: z.string().date(),
  warmup: z.string().optional(),
  wod: z.string().optional(),
  notes: z.string().optional(),
  pain_flag: z.boolean(),
  spine_flag: z.boolean(),
  symptom_notes: z.string().optional(),
  program_ref: CommitProgramRefSchema.optional(),
  lifts: z.record(z.string(), CommitSessionLiftEntrySchema).refine(
    (lifts) => Object.keys(lifts).length > 0,
    'At least one lift entry is required.'
  ),
  force_overwrite: z.boolean().optional()
});

export const DraftStatusSchema = z.enum([
  'draft',
  'needs_clarification',
  'ready',
  'committed'
]);

export const SessionDraftSchema = z.object({
  uid: z.string().min(1),
  thread_id: z.string().min(1),
  raw_inputs: z.array(z.string().min(1)).min(1),
  normalized_payload: SessionDraftPayloadSchema,
  missing_fields: z.array(z.string()),
  validation_errors: z.array(z.string()),
  confidence: z.number().min(0).max(1),
  requires_review: z.boolean(),
  status: DraftStatusSchema,
  model_provider: z.string().min(1),
  model_name: z.string().min(1),
  prompt_version: z.string().min(1)
});

export type DraftStatus = z.infer<typeof DraftStatusSchema>;
export type SessionDraftPayload = z.infer<typeof SessionDraftPayloadSchema>;
export type SessionCommitPayload = z.infer<typeof SessionCommitPayloadSchema>;
export type SessionDraft = z.infer<typeof SessionDraftSchema>;
