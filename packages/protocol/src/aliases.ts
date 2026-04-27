export const LIFT_DISPLAY_NAMES: Record<string, string> = {
  back_squat: 'Back Squat',
  deadlift: 'Deadlift',
  bench_press: 'Bench Press',
  overhead_press: 'Overhead Press (Shoulder Press)',
  front_squat: 'Front Squat',
  overhead_squat: 'Overhead Squat',
  pull_up: 'Pull-up',
  clean: 'Clean',
  snatch: 'Snatch',
  romanian_deadlift: 'Romanian Deadlift',
  // GHD — present in historical data (Day 88), always blocked on write
  glute_ham_raise: 'Glute Ham Raise (GHD)',
};

export const LIFT_ALIASES: Record<string, string[]> = {
  back_squat: [
    'присідання спина', 'присідання зі штангою', 'присідання',
    'back squat', 'back-squat', 'squat',
  ],
  deadlift: [
    'станова', 'станова тяга', 'deadlift', 'dead lift', 'тяга',
  ],
  bench_press: [
    'жим на лавці', 'жим лежачи', 'жим штанги на лавці',
    'bench press', 'bench', 'жим',
  ],
  overhead_press: [
    'жим стоячи', 'жим над головою', 'оверхед', 'shoulder press',
    'overhead press', 'ohp', 'strict press', 'press',
  ],
  front_squat: [
    'фронтальні присідання', 'фронтальні присідання, на груд',
    'присідання зі штангою на грудях', 'front squat', 'front-squat',
    'фронтальне присідання',
  ],
  overhead_squat: [
    'присідання над головою', 'overhead squat', 'ovh', 'ohs',
    'overhead squat ', // trailing-space variant found in HTML export
  ],
  pull_up: [
    'підтягування', 'pull-up', 'pull up', 'pullup', 'chin-up',
    'muscle-up', 'muscle up',
  ],
  clean: [
    'поштовх', 'взяття та поштовх', 'взяття і поштовх',
    'clean', 'power clean', 'hang clean', 'clean and jerk',
  ],
  snatch: [
    'ривок', 'snatch', 'power snatch', 'hang snatch',
  ],
  romanian_deadlift: [
    'румунська тяга', 'rdl', 'romanian deadlift',
  ],
  // GHD — blocked on MCP write; present in migration data
  glute_ham_raise: [
    'ghd', 'ghd situp', 'ghd sit-up', 'ghd sit up',
    'glute ham raise', 'glute-ham raise',
    'glute ham developer', 'glute-ham developer',
    'glute ham developer (ghd) sit-up',
  ],
};

// Normalised alias → canonical ID lookup
const aliasToCanonical = new Map<string, string>();
for (const [canonicalId, aliasList] of Object.entries(LIFT_ALIASES)) {
  for (const alias of aliasList) {
    aliasToCanonical.set(alias.toLowerCase().trim(), canonicalId);
  }
  aliasToCanonical.set(canonicalId.toLowerCase(), canonicalId);
}

export function resolveAlias(name: string): string {
  const normalized = name.toLowerCase().trim();
  return (
    aliasToCanonical.get(normalized) ??
    normalized.replace(/[\s\-–—]+/g, '_').replace(/[^a-z0-9_]/g, '')
  );
}

export function getAliasesForLift(canonicalId: string): string[] {
  return LIFT_ALIASES[canonicalId] ?? [];
}

// Canonical IDs that must never be written via the MCP log_session tool.
const GHD_BLOCKED_IDS = new Set(['glute_ham_raise']);

export function isGhdBlocked(canonicalId: string): boolean {
  return GHD_BLOCKED_IDS.has(canonicalId) || canonicalId.includes('ghd');
}
