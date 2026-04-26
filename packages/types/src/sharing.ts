import type { Timestamp } from 'firebase-admin/firestore';
import type { RuleStatus } from './lift.js';

export interface SharingFields {
  display_name: boolean;
  bio: boolean;
  total_sessions: boolean;
  sessions_per_week_avg: boolean;
  current_lifts: boolean;
  all_time_prs: boolean;
  age_group: boolean;
  location: boolean;
  streak_days_since_last_pain: boolean;
}

export interface SharingDocument {
  username: string;
  is_public: boolean;
  fields: SharingFields;
  updated_at: Timestamp;
}

export interface PublicLiftEntry {
  weight_kg: number;
  rule_status: RuleStatus;
}

export interface PublicProfileDocument {
  username: string;
  display_name?: string;
  bio?: string;
  total_sessions?: number;
  sessions_per_week_avg?: number;
  current_lifts?: Record<string, PublicLiftEntry>;
  all_time_prs?: Record<string, { weight_kg: number }>;
  age_group?: string;
  generated_at: Timestamp;
}
