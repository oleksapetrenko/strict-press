export const SCHEME_TYPES = [
  'straight_sets',
  'emom',
  'amrap',
  'ladder',
  'for_time',
  'every_x_min'
] as const;

export type SchemeType = typeof SCHEME_TYPES[number];

export interface SchemeParams {
  interval_sec?: number;
  time_cap_sec?: number;
  rounds?: number;
  target_reps?: number[];
}

export const LIFT_VARIANTS = [
  'paused',
  'tempo',
  'competition',
  'touch_and_go',
  'deficit',
  'banded'
] as const;

export type LiftVariant = typeof LIFT_VARIANTS[number];
