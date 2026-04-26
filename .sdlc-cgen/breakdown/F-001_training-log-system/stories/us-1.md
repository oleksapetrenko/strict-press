# US-1: Define Firestore Schema and TypeScript Types

**Epic:** `F-001` - training-log-system

## Description

As a developer, I want canonical TypeScript interfaces for all Firestore document types, so that every service (MCP server, Cloud Functions, migration script) works from the same data contract and TypeScript compilation catches schema drift.

All interfaces live in `packages/types` and are shared across all workspaces via npm workspaces.

## Acceptance Criteria

1. **[AC-1.1]**: **Given** the `packages/types` workspace, **When** `tsc --noEmit` is run, **Then** the build exits 0 with no type errors.
2. **[AC-1.2]**: **Given** the type definitions, **When** a `SessionDocument` is constructed with a missing required field, **Then** TypeScript reports a compile-time error.
3. **[AC-1.3]**: **Given** the type definitions, **When** a `LiftDocument.rule_status` is assigned any value not in `'building' | 'controlled' | 'ready_to_progress'`, **Then** TypeScript reports a compile-time error.
4. **[AC-1.4]**: **Given** the `packages/types` package, **When** another workspace imports `@training-log/types`, **Then** all exported types are available with full IDE autocompletion.

## Edge Cases

- **Unknown lift name**: `resolveCanonicalLiftId` receives a name with no alias → returns a snake_case slugified version, not an error.
- **Optional fields**: `warmup`, `wod`, `notes`, `symptom_notes` are optional; code accessing them must handle `undefined` — enforced by `strictNullChecks: true`.
- **Firestore Timestamp vs Date**: All date fields use `FirebaseFirestore.Timestamp`, not `Date`, to prevent accidental serialization issues.

## OpenAPI Spec

Not applicable — this story produces TypeScript types, not REST endpoints.

## Data Models

```dbml
Enum session_source {
  mcp_chat
  migration
  manual
}

Enum rule_status {
  building
  controlled
  ready_to_progress
}

Enum rep_target {
  ten    [note: 'value: 10']
  fifteen [note: 'value: 15']
  twenty  [note: 'value: 20']
}

Enum biometric_source {
  suunto
  garmin
  polar
  apple_health
  manual
}

Enum language_code {
  uk
  en
}

Enum rule_strictness {
  strict
  advisory
}

Table users {
  uid            varchar        [pk, not null]
  username       varchar        [not null, unique]
  display_name   varchar        [not null]
  email          varchar        [not null]
  language       language_code  [not null, default: 'uk']
  watch_vendors  varchar[]      [not null, default: '{}']
  bio            text
  age_group      varchar
  location_country varchar
  invited_by     varchar        [ref: > users.uid]
  pain_flag_hard_block boolean  [not null, default: true]
  rule_strictness rule_strictness [not null, default: 'strict']
  created_at     timestamp      [not null]
}

Table sessions {
  doc_id         varchar        [pk]
  uid            varchar        [not null, ref: > users.uid]
  day_num        integer        [not null]
  date           timestamp      [not null]
  warmup         text
  wod            text
  notes          text
  pain_flag      boolean        [not null, default: false]
  spine_flag     boolean        [not null, default: false]
  symptom_notes  text
  source         session_source [not null]
  created_at     timestamp      [not null]
  updated_at     timestamp      [not null]
}

Table session_lifts {
  id             varchar   [pk]
  session_doc_id varchar   [not null, ref: > sessions.doc_id]
  uid            varchar   [not null, ref: > users.uid]
  lift_id        varchar   [not null]
  pain_noted     boolean   [not null, default: false]
  override       boolean   [not null, default: false]
}

Table session_lift_sets {
  id              varchar  [pk]
  session_lift_id varchar  [not null, ref: > session_lifts.id]
  weight_kg       decimal  [not null]
  reps            integer  [not null]
}

Table lifts {
  doc_id                     varchar          [pk]
  uid                        varchar          [not null, ref: > users.uid]
  lift_id                    varchar          [not null]
  display_name_en            varchar          [not null]
  aliases                    varchar[]        [not null]
  weight_kg                  decimal          [not null]
  rep_target                 rep_target       [not null]
  rule_status                rule_status      [not null]
  sessions_at_current_weight integer          [not null, default: 0]
  pr_weight_kg               decimal          [not null]
  pr_date                    timestamp        [not null]
  pr_day_num                 integer          [not null]
  last_pain_day_num          integer
  pain_block_remaining       integer          [not null, default: 0]
  last_session_day_num       integer          [not null]
  created_at                 timestamp        [not null]
  updated_at                 timestamp        [not null]
}

Table sharing {
  uid                              varchar   [pk, ref: > users.uid]
  username                         varchar   [not null]
  is_public                        boolean   [not null, default: false]
  field_display_name               boolean   [not null, default: false]
  field_bio                        boolean   [not null, default: false]
  field_total_sessions             boolean   [not null, default: false]
  field_sessions_per_week_avg      boolean   [not null, default: false]
  field_current_lifts              boolean   [not null, default: false]
  field_all_time_prs               boolean   [not null, default: false]
  field_age_group                  boolean   [not null, default: false]
  field_location                   boolean   [not null, default: false]
  field_streak_days_since_last_pain boolean  [not null, default: false]
  updated_at                       timestamp [not null]
}
```

## Validation Strategy

Run `npm run typecheck --workspace=packages/types` — must exit 0. Intentionally assign an invalid value to `rule_status` in a throwaway `.ts` scratch file and confirm TypeScript reports an error before deleting it. Verify the `@training-log/types` import resolves correctly from `scripts/` and `tests/` workspaces.
