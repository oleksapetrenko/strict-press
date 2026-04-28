import type { Timestamp } from 'firebase-admin/firestore';
import type { SchemeType, SchemeParams, LiftVariant } from './scheme.js';

export interface LiftSet {
  weight_kg: number;
  reps: number;
}

export interface SessionLiftEntry {
  sets: LiftSet[];
  pain_noted?: boolean;
  override?: boolean;
  // New fields — optional for backward compat with migrated data
  scheme?: SchemeType;
  scheme_params?: SchemeParams;
  variant?: LiftVariant;
  weight_kg?: number | null;  // null = body weight; overrides lift.default_weight
}

export interface ProgramRef {
  program_id: string;
  week_num: number;
}

export type SessionSource = 'mcp_chat' | 'migration' | 'ai_migration' | 'manual' | 'rest_api' | 'web_chat';

export interface SessionDocument {
  day_num: number;
  date: Timestamp;
  warmup?: string;
  wod?: string;
  notes?: string;
  pain_flag: boolean;
  spine_flag: boolean;
  symptom_notes?: string;
  lifts: Record<string, SessionLiftEntry>;
  source: SessionSource;
  created_at: Timestamp;
  updated_at: Timestamp;
  // New field
  program_ref?: ProgramRef;
}

export interface LogSessionInput {
  day_num: number;
  date: string;
  warmup?: string;
  wod?: string;
  notes?: string;
  pain_flag: boolean;
  spine_flag: boolean;
  symptom_notes?: string;
  lifts: Record<string, SessionLiftEntry>;
  force_overwrite?: boolean;
  program_ref?: ProgramRef;
}

export interface DraftSessionLiftEntry {
  sets?: Array<Partial<LiftSet>>;
  pain_noted?: boolean;
  override?: boolean;
  scheme?: SchemeType;
  scheme_params?: Partial<SchemeParams>;
  variant?: LiftVariant;
  weight_kg?: number | null;
}

export interface DraftLogSessionInput extends Omit<Partial<LogSessionInput>, 'lifts' | 'program_ref'> {
  lifts?: Record<string, DraftSessionLiftEntry>;
  program_ref?: Partial<ProgramRef>;
}

export type SessionDraftStatus = 'draft' | 'needs_clarification' | 'ready' | 'committed';

export interface SessionDraft {
  uid: string;
  thread_id: string;
  raw_inputs: string[];
  normalized_payload: DraftLogSessionInput;
  missing_fields: string[];
  validation_errors: string[];
  confidence: number;
  requires_review: boolean;
  status: SessionDraftStatus;
  model_provider: string;
  model_name: string;
  prompt_version: string;
}
