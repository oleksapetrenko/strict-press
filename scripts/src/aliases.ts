export {
  LIFT_DISPLAY_NAMES,
  LIFT_ALIASES,
  getAliasesForLift,
  isGhdBlocked,
} from '@training-log/protocol';

// Kept for backwards-compat with migrate.ts
export { resolveAlias as resolveCanonicalLiftId } from '@training-log/protocol';
