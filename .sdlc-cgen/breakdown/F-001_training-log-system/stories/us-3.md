# US-3: Migrate 229 Historical Training Sessions

**Epic:** `F-001` - training-log-system

## Description

As the system owner, I want all 229 historical training sessions imported into Firestore under my uid, so that the MCP server and web app have a complete dataset from day one and I don't lose my training history when switching away from Apple Journal.

## Acceptance Criteria

1. **[AC-3.1]**: **Given** the migration script runs with `--dry-run`, **When** 229 source records are provided, **Then** it prints a summary of 229 sessions and N lifts without writing to Firestore.
2. **[AC-3.2]**: **Given** the migration script runs without `--dry-run`, **When** complete, **Then** Firestore contains exactly 229 documents in `/users/{uid}/sessions`, each with a document ID equal to its `day_num`.
3. **[AC-3.3]**: **Given** the migration completes, **When** the same script is run again with the same input, **Then** no additional documents are created (idempotent — uses `.set()` not `.add()`).
4. **[AC-3.4]**: **Given** sessions containing lifts, **When** the migration completes, **Then** `/users/{uid}/lifts` contains one document per canonical lift ID with `rule_status`, `weight_kg`, `pr_weight_kg`, and `pain_block_remaining` derived from the full session history.
5. **[AC-3.5]**: **Given** the migration completes, **When** the Firestore console is opened, **Then** `/users/{uid}` profile, `/usernames/{username}`, and `/admins/{uid}` documents are present with correct values.
6. **[AC-3.6]**: **Given** a source record contains a Ukrainian lift name, **When** the migration processes it, **Then** the lift is written under the correct canonical English lift ID (e.g., `присідання` → `back_squat`).

## Edge Cases

- **Unknown lift name**: A lift name not in the alias map → slug-converted to a new canonical ID and logged as a warning. Script does not abort.
- **Missing date field**: Source record has no `date` → script aborts with a clear error message identifying the `day_num`.
- **Batch limit**: Firestore batches are capped at 500 operations; script uses batches of 400 to stay safely under limit.
- **Admin bootstrap conflict**: If `/admins/{uid}` already exists, `.set()` is a no-op (merge: false would overwrite, merge: true preserves fields — use `set(doc, { merge: true })`).
- **Username already taken**: If `/usernames/{username}` already points to a different uid, the script logs a warning and skips the username write rather than overwriting.

## OpenAPI Spec

Not applicable — this story is a one-time migration script, not a REST endpoint.

## Data Models

```dbml
Table sessions {
  doc_id         varchar        [pk, note: 'String(day_num)']
  uid            varchar        [not null, ref: > users.uid]
  day_num        integer        [not null]
  date           timestamp      [not null]
  warmup         text
  wod            text
  notes          text
  pain_flag      boolean        [not null, default: false]
  spine_flag     boolean        [not null, default: false]
  symptom_notes  text
  source         session_source [not null, default: 'migration']
  created_at     timestamp      [not null]
  updated_at     timestamp      [not null]
}

Table session_lifts {
  id             varchar  [pk]
  session_doc_id varchar  [not null, ref: > sessions.doc_id]
  uid            varchar  [not null, ref: > users.uid]
  lift_id        varchar  [not null]
  pain_noted     boolean  [not null, default: false]
  override       boolean  [not null, default: false]
}

Table session_lift_sets {
  id              varchar  [pk]
  session_lift_id varchar  [not null, ref: > session_lifts.id]
  weight_kg       decimal  [not null]
  reps            integer  [not null]
}

Table lifts {
  doc_id                     varchar      [pk, note: 'Canonical lift_id']
  uid                        varchar      [not null, ref: > users.uid]
  lift_id                    varchar      [not null]
  display_name_en            varchar      [not null]
  aliases                    varchar[]    [not null]
  weight_kg                  decimal      [not null]
  rep_target                 integer      [not null, note: '10|15|20']
  rule_status                varchar      [not null, note: 'building|controlled|ready_to_progress']
  sessions_at_current_weight integer      [not null, default: 0]
  pr_weight_kg               decimal      [not null]
  pr_date                    timestamp    [not null]
  pr_day_num                 integer      [not null]
  last_pain_day_num          integer
  pain_block_remaining       integer      [not null, default: 0]
  last_session_day_num       integer      [not null]
  created_at                 timestamp    [not null]
  updated_at                 timestamp    [not null]
}

Table users {
  uid            varchar   [pk]
  username       varchar   [not null]
  display_name   varchar   [not null]
  email          varchar   [not null]
  language       varchar   [not null, default: 'uk']
  watch_vendors  varchar[] [not null, default: '{}']
  pain_flag_hard_block boolean [not null, default: true]
  rule_strictness varchar  [not null, default: 'strict']
  created_at     timestamp [not null]
}

Table usernames {
  username varchar [pk]
  uid      varchar [not null, ref: > users.uid]
}

Table admins {
  uid      varchar   [pk, ref: > users.uid]
  added_at timestamp [not null]
  added_by varchar   [not null]
}
```

## Validation Strategy

1. Run with `--dry-run`: confirm "229 sessions, N lifts" summary and exit 0.
2. Run without `--dry-run`.
3. Open Firestore console: count documents in `/users/{uid}/sessions` — must be 229.
4. Spot-check 3 sessions: verify `day_num`, `date`, `pain_flag`, and at least one lift entry.
5. Check `/users/{uid}/lifts/back_squat` (or equivalent): verify `rule_status`, `pr_weight_kg`, `pain_block_remaining`.
6. Run the script a second time: confirm no new documents appear and the existing documents are unchanged (idempotency).
