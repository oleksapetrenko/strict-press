import type { Timestamp } from 'firebase-admin/firestore';
import type { LiftDocument } from '@training-log/types';
import { inferRepTarget, computeRuleStatus } from '@training-log/protocol';
import { LIFT_DISPLAY_NAMES, getAliasesForLift } from './aliases.js';

export interface LiftSetRecord {
  weight_kg: number;
  reps: number;
}

export interface LiftSessionRecord {
  day_num: number;
  date: Timestamp;
  sets: LiftSetRecord[];
  pain_flag: boolean;
}

export interface LiftAccumulator {
  lift_id: string;
  sessions: LiftSessionRecord[];
}

export function buildLiftDocument(acc: LiftAccumulator, serverTimestamp: Timestamp): LiftDocument {
  const { lift_id, sessions } = acc;
  const sorted = [...sessions].sort((a, b) => a.day_num - b.day_num);

  if (sorted.length === 0) throw new Error(`Lift ${lift_id} has no sessions`);

  const latest = sorted[sorted.length - 1];
  const latestWeight = latest.sets.length > 0
    ? Math.max(...latest.sets.map(s => s.weight_kg))
    : 0;
  const repTarget = inferRepTarget(latest.sets);
  const ruleStatus = computeRuleStatus(latest.sets, repTarget);

  let prWeightKg = 0;
  let prDayNum = sorted[0].day_num;
  let prDate = sorted[0].date;
  for (const s of sorted) {
    const sessionMax = s.sets.length > 0 ? Math.max(...s.sets.map(x => x.weight_kg)) : 0;
    if (sessionMax > prWeightKg) {
      prWeightKg = sessionMax;
      prDayNum = s.day_num;
      prDate = s.date;
    }
  }

  const painSessions = sorted.filter(s => s.pain_flag);
  const lastPainDayNum = painSessions.length > 0
    ? painSessions[painSessions.length - 1].day_num
    : null;

  let painBlockRemaining: 0 | 1 | 2 = 0;
  if (lastPainDayNum !== null) {
    const sessionsSincePain = sorted.filter(s => !s.pain_flag && s.day_num > lastPainDayNum).length;
    painBlockRemaining = Math.min(2, Math.max(0, 2 - sessionsSincePain)) as 0 | 1 | 2;
  }

  const reversedIdx = [...sorted].reverse().findIndex(
    s => s.sets.some(x => x.weight_kg !== latestWeight && x.weight_kg > 0),
  );
  const sessionsAtWeight = reversedIdx === -1 ? sorted.length : reversedIdx;

  return {
    lift_id,
    display_name_en: LIFT_DISPLAY_NAMES[lift_id] ?? lift_id.replace(/_/g, ' '),
    aliases: getAliasesForLift(lift_id),
    weight_kg: latestWeight,
    rep_target: repTarget,
    rule_status: ruleStatus,
    sessions_at_current_weight: sessionsAtWeight,
    pr_weight_kg: prWeightKg,
    pr_date: prDate,
    pr_day_num: prDayNum,
    last_pain_day_num: lastPainDayNum,
    pain_block_remaining: painBlockRemaining,
    last_session_day_num: latest.day_num,
    created_at: sorted[0].date,
    updated_at: serverTimestamp,
  };
}
