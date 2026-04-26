export type RepTarget = 10 | 15 | 20;
export type RuleStatus = 'building' | 'controlled' | 'ready_to_progress';
export type PainBlockRemaining = 0 | 1 | 2;

export interface LiftSetRecord {
  weight_kg: number;
  reps: number;
}

export interface LiftEntryInput {
  sets: LiftSetRecord[];
}

/** Current persisted state of a lift — uses plain Date (no Firestore dependency). */
export interface LiftState {
  weight_kg: number;
  rep_target: RepTarget;
  rule_status: RuleStatus;
  sessions_at_current_weight: number;
  pr_weight_kg: number;
  pr_date: Date;
  pr_day_num: number;
  last_pain_day_num: number | null;
  pain_block_remaining: PainBlockRemaining;
  last_session_day_num: number;
  created_at: Date;
}

/** Output of computeLiftUpdate — plain state plus metadata for the caller. */
export interface LiftStateUpdate extends LiftState {
  isNew: boolean;
  prAchieved: boolean;
}

// ── Rep target inference ──────────────────────────────────────────────────────

export function inferRepTarget(sets: LiftSetRecord[]): RepTarget {
  const validReps = sets.filter((s) => s.reps > 0 && s.weight_kg > 0).map((s) => s.reps);
  if (validReps.length === 0) return 10;
  const maxReps = Math.max(...validReps);
  if (maxReps >= 20) return 20;
  if (maxReps >= 15) return 15;
  return 10;
}

// ── Rule status ───────────────────────────────────────────────────────────────

export function computeRuleStatus(sets: LiftSetRecord[], repTarget: RepTarget): RuleStatus {
  const validReps = sets.filter((s) => s.reps > 0 && s.weight_kg > 0).map((s) => s.reps);
  if (validReps.length === 0) return 'building';
  const maxReps = Math.max(...validReps);
  if (maxReps >= 20) return 'ready_to_progress';
  if (maxReps >= repTarget) return 'controlled';
  return 'building';
}

// ── Main lift state update ────────────────────────────────────────────────────

export function computeLiftUpdate(
  existing: LiftState | null,
  entry: LiftEntryInput,
  dayNum: number,
  sessionDate: Date,
  painFlag: boolean,
): LiftStateUpdate {
  const sets = entry.sets;
  const validSets = sets.filter((s) => s.weight_kg > 0);
  const sessionMaxWeight = validSets.length > 0 ? Math.max(...validSets.map((s) => s.weight_kg)) : 0;
  const repTarget = inferRepTarget(sets);
  const ruleStatus = computeRuleStatus(sets, repTarget);

  // PR tracking
  let prWeightKg: number;
  let prDayNum: number;
  let prDate: Date;
  let prAchieved: boolean;

  if (existing && sessionMaxWeight <= existing.pr_weight_kg) {
    prWeightKg = existing.pr_weight_kg;
    prDayNum = existing.pr_day_num;
    prDate = existing.pr_date;
    prAchieved = false;
  } else {
    prWeightKg = sessionMaxWeight;
    prDayNum = dayNum;
    prDate = sessionDate;
    prAchieved = sessionMaxWeight > 0;
  }

  // sessions_at_current_weight resets to 1 when weight changes
  const sessionsAtCurrentWeight =
    existing && sessionMaxWeight === existing.weight_kg
      ? existing.sessions_at_current_weight + 1
      : 1;

  // Pain state
  let lastPainDayNum: number | null = existing?.last_pain_day_num ?? null;
  let painBlockRemaining: PainBlockRemaining = existing?.pain_block_remaining ?? 0;

  if (painFlag) {
    // New pain event — reset block to max
    lastPainDayNum = dayNum;
    painBlockRemaining = 2;
  } else if (painBlockRemaining > 0) {
    // Clean session — decrement remaining block
    painBlockRemaining = Math.max(0, painBlockRemaining - 1) as PainBlockRemaining;
  }

  return {
    weight_kg: sessionMaxWeight,
    rep_target: repTarget,
    rule_status: ruleStatus,
    sessions_at_current_weight: sessionsAtCurrentWeight,
    pr_weight_kg: prWeightKg,
    pr_date: prDate,
    pr_day_num: prDayNum,
    last_pain_day_num: lastPainDayNum,
    pain_block_remaining: painBlockRemaining,
    last_session_day_num: dayNum,
    created_at: existing?.created_at ?? sessionDate,
    isNew: existing === null,
    prAchieved,
  };
}
