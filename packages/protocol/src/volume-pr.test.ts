import { describe, it, expect } from 'vitest';
import { computeVolumePR } from './volume-pr.js';

describe('computeVolumePR', () => {
  it('treats first session as a PR when no prior history', () => {
    const result = computeVolumePR([{ reps: 7 }, { reps: 7 }, { reps: 7 }, { reps: 7 }], null);
    expect(result.total_reps).toBe(28);
    expect(result.is_pr).toBe(true);
    expect(result.previous_pr).toBeUndefined();
  });

  it('returns is_pr true when total reps exceeds previous best', () => {
    const result = computeVolumePR([{ reps: 9 }, { reps: 8 }, { reps: 7 }, { reps: 5 }], 25);
    expect(result.total_reps).toBe(29);
    expect(result.is_pr).toBe(true);
    expect(result.previous_pr).toBe(25);
  });

  it('returns is_pr false when total reps equals previous best', () => {
    const result = computeVolumePR([{ reps: 5 }, { reps: 5 }], 10);
    expect(result.total_reps).toBe(10);
    expect(result.is_pr).toBe(false);
  });

  it('returns is_pr false when total reps is less than previous best', () => {
    const result = computeVolumePR([{ reps: 4 }, { reps: 4 }, { reps: 4 }], 20);
    expect(result.total_reps).toBe(12);
    expect(result.is_pr).toBe(false);
  });

  it('handles empty sets gracefully', () => {
    const result = computeVolumePR([], null);
    expect(result.total_reps).toBe(0);
    expect(result.is_pr).toBe(false);
  });
});
