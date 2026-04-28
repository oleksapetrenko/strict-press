import type { Timestamp } from 'firebase-admin/firestore';

export type RepTarget = 10 | 15 | 20;
export type RuleStatus = 'building' | 'controlled' | 'ready_to_progress';
export type LiftType = 'main' | 'accessory';
export type ProgressionRule = '10_15_20' | 'volume_pr' | 'none';
export type DefaultWeight = 'bw' | number;

export interface LiftDocument {
  lift_id: string;
  display_name_en: string;
  aliases: string[];
  weight_kg: number;
  rep_target: RepTarget;
  rule_status: RuleStatus;
  sessions_at_current_weight: number;
  pr_weight_kg: number;
  pr_date: Timestamp;
  pr_day_num: number;
  last_pain_day_num: number | null;
  last_session_day_num: number;
  created_at: Timestamp;
  updated_at: Timestamp;
  // New fields — optional for backward compat with migrated data
  type?: LiftType;
  progression_rule?: ProgressionRule;
  default_weight?: DefaultWeight;
}
