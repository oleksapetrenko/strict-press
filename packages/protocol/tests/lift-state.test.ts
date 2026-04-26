import { describe, it, expect } from 'vitest';
import {
  inferRepTarget,
  computeRuleStatus,
  computeLiftUpdate,
  type LiftState,
  type LiftSetRecord,
} from '../src/lift-state';

// ── Fixtures ──────────────────────────────────────────────────────────────────

const D1 = new Date('2024-01-01');
const D2 = new Date('2024-01-08');
const D3 = new Date('2024-01-15');

function sets(...pairs: [number, number][]): LiftSetRecord[] {
  return pairs.map(([weight_kg, reps]) => ({ weight_kg, reps }));
}

function baseState(overrides: Partial<LiftState> = {}): LiftState {
  return {
    weight_kg: 80,
    rep_target: 10,
    rule_status: 'building',
    sessions_at_current_weight: 1,
    pr_weight_kg: 80,
    pr_date: D1,
    pr_day_num: 1,
    last_pain_day_num: null,
    pain_block_remaining: 0,
    last_session_day_num: 1,
    created_at: D1,
    ...overrides,
  };
}

// ── inferRepTarget ────────────────────────────────────────────────────────────

describe('inferRepTarget', () => {
  it('returns 10 when sets are empty', () => {
    expect(inferRepTarget([])).toBe(10);
  });

  it('returns 10 when all reps are 0', () => {
    expect(inferRepTarget(sets([80, 0], [80, 0]))).toBe(10);
  });

  it('returns 10 when all weights are 0', () => {
    expect(inferRepTarget(sets([0, 15]))).toBe(10);
  });

  it('returns 10 for max reps below 15', () => {
    expect(inferRepTarget(sets([80, 10], [80, 8]))).toBe(10);
    expect(inferRepTarget(sets([80, 14]))).toBe(10);
  });

  it('returns 15 for max reps in [15, 19]', () => {
    expect(inferRepTarget(sets([80, 15]))).toBe(15);
    expect(inferRepTarget(sets([80, 19]))).toBe(15);
  });

  it('returns 20 for max reps >= 20', () => {
    expect(inferRepTarget(sets([80, 20]))).toBe(20);
    expect(inferRepTarget(sets([80, 25]))).toBe(20);
  });

  it('takes the max reps across all sets', () => {
    expect(inferRepTarget(sets([80, 8], [80, 15], [80, 12]))).toBe(15);
  });
});

// ── computeRuleStatus ─────────────────────────────────────────────────────────

describe('computeRuleStatus', () => {
  it('returns building when sets are empty', () => {
    expect(computeRuleStatus([], 10)).toBe('building');
  });

  it('returns building when max reps below rep target', () => {
    expect(computeRuleStatus(sets([80, 8], [80, 6]), 10)).toBe('building');
  });

  it('returns controlled when max reps equal rep target', () => {
    expect(computeRuleStatus(sets([80, 10], [80, 8]), 10)).toBe('controlled');
  });

  it('returns controlled when max reps exceed target but below 20', () => {
    expect(computeRuleStatus(sets([80, 15]), 10)).toBe('controlled');
    expect(computeRuleStatus(sets([80, 19]), 10)).toBe('controlled');
  });

  it('returns ready_to_progress when max reps >= 20', () => {
    expect(computeRuleStatus(sets([80, 20]), 10)).toBe('ready_to_progress');
    expect(computeRuleStatus(sets([80, 20]), 20)).toBe('ready_to_progress');
  });

  it('ignores zero-weight sets', () => {
    expect(computeRuleStatus(sets([0, 20], [80, 8]), 10)).toBe('building');
  });
});

// ── computeLiftUpdate — PR tracking ──────────────────────────────────────────

describe('computeLiftUpdate: PR tracking', () => {
  it('sets PR to session weight when creating a new lift', () => {
    const result = computeLiftUpdate(null, { sets: sets([90, 10]) }, 2, D2, false);
    expect(result.pr_weight_kg).toBe(90);
    expect(result.pr_day_num).toBe(2);
    expect(result.pr_date).toBe(D2);
    expect(result.prAchieved).toBe(true);
    expect(result.isNew).toBe(true);
  });

  it('does not flag PR when weight equals current PR', () => {
    const result = computeLiftUpdate(
      baseState({ pr_weight_kg: 90, pr_day_num: 1, pr_date: D1 }),
      { sets: sets([90, 10]) },
      2, D2, false,
    );
    expect(result.pr_weight_kg).toBe(90);
    expect(result.pr_day_num).toBe(1); // unchanged
    expect(result.prAchieved).toBe(false);
  });

  it('updates PR when session weight exceeds existing PR', () => {
    const result = computeLiftUpdate(
      baseState({ pr_weight_kg: 80 }),
      { sets: sets([100, 5]) },
      3, D3, false,
    );
    expect(result.pr_weight_kg).toBe(100);
    expect(result.pr_day_num).toBe(3);
    expect(result.prAchieved).toBe(true);
  });

  it('preserves existing PR when session weight is lower', () => {
    const result = computeLiftUpdate(
      baseState({ pr_weight_kg: 100, pr_day_num: 1 }),
      { sets: sets([80, 10]) },
      2, D2, false,
    );
    expect(result.pr_weight_kg).toBe(100);
    expect(result.pr_day_num).toBe(1);
    expect(result.prAchieved).toBe(false);
  });

  it('does not flag PR for new lift with zero-weight sets', () => {
    const result = computeLiftUpdate(null, { sets: sets([0, 10]) }, 1, D1, false);
    expect(result.prAchieved).toBe(false);
  });
});

// ── computeLiftUpdate — sessions_at_current_weight ───────────────────────────

describe('computeLiftUpdate: sessions_at_current_weight', () => {
  it('resets to 1 when weight increases', () => {
    const result = computeLiftUpdate(
      baseState({ weight_kg: 80, sessions_at_current_weight: 4 }),
      { sets: sets([85, 10]) },
      2, D2, false,
    );
    expect(result.sessions_at_current_weight).toBe(1);
  });

  it('resets to 1 when weight decreases', () => {
    const result = computeLiftUpdate(
      baseState({ weight_kg: 80, sessions_at_current_weight: 3 }),
      { sets: sets([75, 10]) },
      2, D2, false,
    );
    expect(result.sessions_at_current_weight).toBe(1);
  });

  it('increments when weight stays the same', () => {
    const result = computeLiftUpdate(
      baseState({ weight_kg: 80, sessions_at_current_weight: 2 }),
      { sets: sets([80, 12]) },
      2, D2, false,
    );
    expect(result.sessions_at_current_weight).toBe(3);
  });

  it('starts at 1 for a new lift', () => {
    const result = computeLiftUpdate(null, { sets: sets([80, 10]) }, 1, D1, false);
    expect(result.sessions_at_current_weight).toBe(1);
  });
});

// ── computeLiftUpdate — pain block ────────────────────────────────────────────

describe('computeLiftUpdate: pain block', () => {
  it('sets pain_block_remaining to 2 when session has pain flag', () => {
    const result = computeLiftUpdate(
      baseState({ pain_block_remaining: 0 }),
      { sets: sets([80, 10]) },
      2, D2, true, // painFlag = true
    );
    expect(result.pain_block_remaining).toBe(2);
    expect(result.last_pain_day_num).toBe(2);
  });

  it('decrements pain_block_remaining on a clean session', () => {
    const result = computeLiftUpdate(
      baseState({ pain_block_remaining: 2, last_pain_day_num: 1 }),
      { sets: sets([80, 10]) },
      2, D2, false,
    );
    expect(result.pain_block_remaining).toBe(1);
    expect(result.last_pain_day_num).toBe(1); // unchanged
  });

  it('decrements from 1 to 0 on second clean session', () => {
    const result = computeLiftUpdate(
      baseState({ pain_block_remaining: 1, last_pain_day_num: 1 }),
      { sets: sets([80, 10]) },
      3, D3, false,
    );
    expect(result.pain_block_remaining).toBe(0);
  });

  it('does not go below 0', () => {
    const result = computeLiftUpdate(
      baseState({ pain_block_remaining: 0 }),
      { sets: sets([80, 10]) },
      2, D2, false,
    );
    expect(result.pain_block_remaining).toBe(0);
  });

  it('resets block to 2 if pain occurs again during existing block', () => {
    const result = computeLiftUpdate(
      baseState({ pain_block_remaining: 1, last_pain_day_num: 1 }),
      { sets: sets([80, 10]) },
      3, D3, true, // pain again
    );
    expect(result.pain_block_remaining).toBe(2);
    expect(result.last_pain_day_num).toBe(3);
  });

  it('initialises pain state for a new lift with pain', () => {
    const result = computeLiftUpdate(null, { sets: sets([80, 10]) }, 1, D1, true);
    expect(result.pain_block_remaining).toBe(2);
    expect(result.last_pain_day_num).toBe(1);
  });
});

// ── computeLiftUpdate — misc ──────────────────────────────────────────────────

describe('computeLiftUpdate: misc', () => {
  it('preserves created_at from existing lift', () => {
    const result = computeLiftUpdate(
      baseState({ created_at: D1 }),
      { sets: sets([80, 10]) },
      2, D2, false,
    );
    expect(result.created_at).toBe(D1);
  });

  it('sets created_at to sessionDate for new lift', () => {
    const result = computeLiftUpdate(null, { sets: sets([80, 10]) }, 1, D1, false);
    expect(result.created_at).toBe(D1);
  });

  it('updates last_session_day_num to current day', () => {
    const result = computeLiftUpdate(
      baseState({ last_session_day_num: 1 }),
      { sets: sets([80, 10]) },
      5, D2, false,
    );
    expect(result.last_session_day_num).toBe(5);
  });
});
