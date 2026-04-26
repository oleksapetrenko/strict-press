import { describe, it, expect } from 'vitest';
import { resolveAlias, isGhdBlocked, getAliasesForLift } from '../src/aliases';

describe('resolveAlias', () => {
  it('resolves canonical English IDs unchanged', () => {
    expect(resolveAlias('back_squat')).toBe('back_squat');
    expect(resolveAlias('deadlift')).toBe('deadlift');
  });

  it('resolves common English aliases', () => {
    expect(resolveAlias('squat')).toBe('back_squat');
    expect(resolveAlias('bench')).toBe('bench_press');
    expect(resolveAlias('ohp')).toBe('overhead_press');
    expect(resolveAlias('rdl')).toBe('romanian_deadlift');
  });

  it('resolves hyphenated English aliases', () => {
    expect(resolveAlias('back-squat')).toBe('back_squat');
    expect(resolveAlias('front-squat')).toBe('front_squat');
    expect(resolveAlias('pull-up')).toBe('pull_up');
  });

  it('resolves Ukrainian aliases', () => {
    expect(resolveAlias('присідання')).toBe('back_squat');
    expect(resolveAlias('станова')).toBe('deadlift');
    expect(resolveAlias('жим на лавці')).toBe('bench_press');
    expect(resolveAlias('жим стоячи')).toBe('overhead_press');
    expect(resolveAlias('фронтальні присідання')).toBe('front_squat');
    expect(resolveAlias('присідання над головою')).toBe('overhead_squat');
    expect(resolveAlias('підтягування')).toBe('pull_up');
    expect(resolveAlias('поштовх')).toBe('clean');
    expect(resolveAlias('ривок')).toBe('snatch');
    expect(resolveAlias('румунська тяга')).toBe('romanian_deadlift');
  });

  it('is case-insensitive', () => {
    expect(resolveAlias('Back Squat')).toBe('back_squat');
    expect(resolveAlias('DEADLIFT')).toBe('deadlift');
    expect(resolveAlias('OHP')).toBe('overhead_press');
  });

  it('trims surrounding whitespace', () => {
    expect(resolveAlias('  squat  ')).toBe('back_squat');
    expect(resolveAlias('overhead squat ')).toBe('overhead_squat'); // trailing-space variant
  });

  it('slugifies unknown names to snake_case', () => {
    expect(resolveAlias('Barbell Row')).toBe('barbell_row');
    expect(resolveAlias('Push-Press')).toBe('push_press');
  });

  it('strips non-alphanumeric characters from unknown names', () => {
    expect(resolveAlias('ring dips!')).toBe('ring_dips');
  });

  it('resolves GHD aliases to glute_ham_raise', () => {
    expect(resolveAlias('ghd')).toBe('glute_ham_raise');
    expect(resolveAlias('ghd situp')).toBe('glute_ham_raise');
    expect(resolveAlias('Glute Ham Developer (GHD) Sit-up'.toLowerCase())).toBe('glute_ham_raise');
  });
});

describe('isGhdBlocked', () => {
  it('blocks glute_ham_raise canonical ID', () => {
    expect(isGhdBlocked('glute_ham_raise')).toBe(true);
  });

  it('blocks any canonical ID containing "ghd"', () => {
    expect(isGhdBlocked('ghd_situp')).toBe(true);
    expect(isGhdBlocked('ghd_back_extension')).toBe(true);
  });

  it('does not block unrelated lifts', () => {
    expect(isGhdBlocked('back_squat')).toBe(false);
    expect(isGhdBlocked('deadlift')).toBe(false);
    expect(isGhdBlocked('overhead_press')).toBe(false);
  });
});

describe('getAliasesForLift', () => {
  it('returns aliases for known lifts', () => {
    const aliases = getAliasesForLift('back_squat');
    expect(aliases).toContain('присідання');
    expect(aliases).toContain('squat');
    expect(aliases.length).toBeGreaterThan(0);
  });

  it('returns empty array for unknown lift', () => {
    expect(getAliasesForLift('barbell_row')).toEqual([]);
  });
});
