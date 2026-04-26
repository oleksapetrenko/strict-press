# US-9: Browse Sessions Timeline

**Epic:** `F-001` - training-log-system

## Description

As an athlete, I want to browse my training history as a chronological list with filtering and pagination, so that I can look back at specific sessions without scrolling through all 229 entries at once.

## Acceptance Criteria

1. **[AC-9.1]**: **Given** a signed-in user, **When** they visit `/sessions`, **Then** sessions are displayed in reverse-chronological order (most recent first), 20 per page, with pagination controls.
2. **[AC-9.2]**: **Given** the `/sessions` list, **When** the user clicks a session row, **Then** they are taken to `/sessions/{day_num}` which shows the full session detail.
3. **[AC-9.3]**: **Given** the `/sessions` list, **When** the user filters by date range, **Then** only sessions within that range are shown and the pagination resets to page 1.
4. **[AC-9.4]**: **Given** the `/sessions` list, **When** the user toggles "pain sessions only", **Then** only sessions with `pain_flag: true` are displayed.
5. **[AC-9.5]**: **Given** a session detail page `/sessions/{day_num}`, **When** the user views it, **Then** all session fields (date, warmup, wod, notes, all lifts with sets, pain_flag, spine_flag, symptom_notes) are displayed.

## Edge Cases

- **Pagination with filter**: Applying a filter while on page 3 must reset to page 1 to avoid showing an empty state when fewer results exist.
- **Session with no lifts**: Valid (rest day or notes-only). Session detail shows "No lifts logged" rather than an empty section with a heading.
- **Deep link to day_num**: `/sessions/1` must load the correct session. An invalid day_num (no document) shows a 404-style empty state, not a crash.

## OpenAPI Spec

Not applicable — sessions are read directly from Firestore via the client SDK.

## Data Models

```dbml
Table sessions {
  doc_id        varchar   [pk]
  uid           varchar   [not null, ref: > users.uid]
  day_num       integer   [not null]
  date          timestamp [not null]
  warmup        text
  wod           text
  notes         text
  pain_flag     boolean   [not null]
  spine_flag    boolean   [not null]
  symptom_notes text
  source        varchar   [not null]
  created_at    timestamp [not null]
  updated_at    timestamp [not null]
}

Table session_lifts {
  id             varchar  [pk]
  session_doc_id varchar  [not null, ref: > sessions.doc_id]
  uid            varchar  [not null, ref: > users.uid]
  lift_id        varchar  [not null]
  pain_noted     boolean  [not null]
  override       boolean  [not null]
}

Table session_lift_sets {
  id              varchar  [pk]
  session_lift_id varchar  [not null, ref: > session_lifts.id]
  weight_kg       decimal  [not null]
  reps            integer  [not null]
}
```

## Validation Strategy

Navigate to `/sessions` — verify sessions appear in reverse-chronological order with correct pagination. Apply a date range filter and verify only matching sessions appear. Toggle the pain filter and verify only pain-flagged sessions show. Click session row and verify full detail renders including all sets. Navigate to `/sessions/99999` (nonexistent) and verify a graceful empty state.
