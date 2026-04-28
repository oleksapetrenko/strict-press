import type { Timestamp } from 'firebase-admin/firestore';
import type { SchemeType, SchemeParams } from './scheme.js';

export interface ProgramDay {
  scheme: SchemeType;
  scheme_params?: SchemeParams;
  target_reps: number[];
  target_sets?: number;
  notes?: string;
}

export type Weekday = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

export interface ProgramWeek {
  week_num: number;
  days: Partial<Record<Weekday, ProgramDay>>;
}

export interface ProgramDocument {
  id: string;
  name: string;
  lift_id: string;
  status: 'active' | 'completed' | 'paused';
  created_at: Timestamp;
  created_by: 'claude' | 'user';
  current_week: number;
  weeks: ProgramWeek[];
}
