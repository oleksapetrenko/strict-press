import type { Timestamp } from 'firebase-admin/firestore';

export interface LiftSet {
  weight_kg: number;
  reps: number;
}

export interface SessionLiftEntry {
  sets: LiftSet[];
  pain_noted?: boolean;
  override?: boolean;
}

export type SessionSource = 'mcp_chat' | 'migration' | 'ai_migration' | 'manual' | 'rest_api';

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
}
