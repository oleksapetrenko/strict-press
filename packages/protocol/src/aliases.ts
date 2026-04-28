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
  glute_ham_raise: 'Glute Ham Raise (GHD)',
  dip: 'Dip',
  thruster: 'Thruster',
  ring_muscle_up: 'Ring Muscle-up',
  bar_muscle_up: 'Bar Muscle-up',
  toes_to_bar: 'Toes-to-Bar',
  wall_ball: 'Wall Ball',
  box_jump: 'Box Jump',
  double_under: 'Double Under',
  burpee: 'Burpee',
  kettlebell_swing: 'Kettlebell Swing',
  row: 'Row (Erg)',
};

export const LIFT_ALIASES: Record<string, string[]> = {
  back_squat: [
    'присідання спина', 'присідання зі штангою', 'присідання',
    'back squat', 'back-squat', 'squat',
    'comp squat', 'competition squat', 'low bar squat', 'high bar squat',
  ],
  deadlift: [
    'станова', 'станова тяга', 'deadlift', 'dead lift', 'тяга',
    'pause deadlift', 'paused deadlift',
    'tng deadlift', 'touch and go deadlift', 'touch-and-go deadlift',
    'sumo deadlift', 'sumo',
    'deficit deadlift',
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
    'kipping pull-up', 'kipping', 'kipping pull up',
    'chest-to-bar', 'chest to bar', 'ctb', 'c2b',
    'strict pull-up', 'strict pull up',
    'weighted pull-up', 'weighted pullup',
  ],
  clean: [
    'поштовх', 'взяття та поштовх', 'взяття і поштовх',
    'clean', 'power clean', 'hang clean', 'clean and jerk',
    'squat clean', 'full clean',
  ],
  snatch: [
    'ривок', 'snatch', 'power snatch', 'hang snatch',
    'squat snatch', 'full snatch',
  ],
  romanian_deadlift: [
    'румунська тяга', 'rdl', 'romanian deadlift',
  ],
  glute_ham_raise: [
    'ghd', 'ghd situp', 'ghd sit-up', 'ghd sit up',
    'glute ham raise', 'glute-ham raise',
    'glute ham developer', 'glute-ham developer',
    'glute ham developer (ghd) sit-up',
  ],
  dip: [
    'діп', 'бруся', 'на брусах', 'брусся', 'dip', 'dips',
    'chest dip', 'tricep dip',
  ],
  thruster: [
    'трастер', 'thruster', 'thrusters',
  ],
  ring_muscle_up: [
    'виходи на кільцях', 'ring muscle-up', 'ring muscle up', 'rmu',
  ],
  bar_muscle_up: [
    'виходи на перекладині', 'bar muscle-up', 'bar muscle up', 'bmu',
  ],
  toes_to_bar: [
    'ноги до перекладини', 'toes-to-bar', 'toes to bar', 't2b', 'ttb',
  ],
  wall_ball: [
    'вол-бол', 'волбол', 'wall ball', 'wall balls', 'wb',
  ],
  box_jump: [
    'стрибки на ящик', 'box jump', 'box jumps', 'bj',
  ],
  double_under: [
    'подвійні', 'подвійне', 'double under', 'double-under', 'double unders', 'du', 'dus',
  ],
  burpee: [
    'бурпі', 'burpee', 'burpees',
  ],
  kettlebell_swing: [
    'махи гирею', 'kettlebell swing', 'kb swing', 'swing', 'american swing', 'russian swing',
  ],
  row: [
    'веслування', 'row', 'rowing', 'erg', 'ergometer', 'concept2',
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

