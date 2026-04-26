import type { Timestamp } from 'firebase-admin/firestore';

export type RepTarget = 10 | 15 | 20;
export type RuleStatus = 'building' | 'controlled' | 'ready_to_progress';
export type PainBlockRemaining = 0 | 1 | 2;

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
  pain_block_remaining: PainBlockRemaining;
  last_session_day_num: number;
  created_at: Timestamp;
  updated_at: Timestamp;
}
