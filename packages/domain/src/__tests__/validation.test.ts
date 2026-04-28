import { describe, expect, it } from 'vitest';
import { validateSessionDraft } from '../validation.js';

describe('validateSessionDraft', () => {
  it('marks a complete payload as ready', () => {
    const result = validateSessionDraft({
      day_num: 14,
      date: '2026-04-27',
      pain_flag: false,
      spine_flag: false,
      lifts: {
        bench_press: {
          sets: [{ weight_kg: 80, reps: 5 }]
        }
      }
    });

    expect(result.status).toBe('ready');
    expect(result.missing_fields).toEqual([]);
    expect(result.validation_errors).toEqual([]);
  });

  it('asks for clarification when required fields are missing and no lift entries are present', () => {
    const result = validateSessionDraft({
      lifts: {}
    });

    expect(result.status).toBe('needs_clarification');
    expect(result.missing_fields).toEqual([
      'day_num',
      'date',
      'pain_flag',
      'spine_flag'
    ]);
    expect(result.validation_errors).toContain(
      'At least one lift entry is required.'
    );
  });

  it('asks for clarification when top-level fields are present but lifts only contain empty entries', () => {
    const result = validateSessionDraft({
      day_num: 14,
      date: '2026-04-27',
      pain_flag: false,
      spine_flag: false,
      lifts: {
        bench_press: {}
      }
    });

    expect(result.status).toBe('needs_clarification');
    expect(result.missing_fields).toEqual([]);
    expect(result.validation_errors).toContain(
      'At least one lift entry is required.'
    );
  });

  it('surfaces schema validation errors for malformed nested values', () => {
    const result = validateSessionDraft({
      day_num: 14,
      date: '2026-04-27',
      pain_flag: false,
      spine_flag: false,
      lifts: {
        bench_press: {
          sets: [{ weight_kg: -5, reps: 5 }]
        }
      }
    });

    expect(result.status).toBe('needs_clarification');
    expect(result.missing_fields).toEqual([]);
    expect(result.validation_errors).toContain(
      'Number must be greater than or equal to 0'
    );
  });

  it('does not mark a payload ready when set data is too incomplete to commit', () => {
    const result = validateSessionDraft({
      day_num: 14,
      date: '2026-04-27',
      pain_flag: false,
      spine_flag: false,
      lifts: {
        bench_press: {
          sets: [{}]
        }
      }
    });

    expect(result.status).toBe('needs_clarification');
    expect(result.missing_fields).toEqual([]);
    expect(result.validation_errors).toContain('Required');
  });
});
