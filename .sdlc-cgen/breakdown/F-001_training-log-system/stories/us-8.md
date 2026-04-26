# US-8: View Today's Training Session

**Epic:** `F-001` - training-log-system

## Description

As an athlete, I want to open the web app and immediately see today's session (or the most recent session if today has none), so that I have a quick at-a-glance view of what I did most recently without navigating through a list.

## Acceptance Criteria

1. **[AC-8.1]**: **Given** a signed-in user with a session logged today (by calendar date), **When** they visit `/today`, **Then** the page displays that session's date, lift names, sets/weights, pain flag indicator, and any notes.
2. **[AC-8.2]**: **Given** a signed-in user with no session logged today, **When** they visit `/today`, **Then** the page displays the most recent past session with a "No session today" indicator.
3. **[AC-8.3]**: **Given** a session with `pain_flag: true`, **When** it is displayed on `/today`, **Then** a visible pain indicator (💢 or equivalent) is shown.
4. **[AC-8.4]**: **Given** a signed-in user with zero sessions, **When** they visit `/today`, **Then** the page displays an empty state message, not a crash or blank screen.
5. **[AC-8.5]**: **Given** the `/today` view, **When** the user is loading data from Firestore, **Then** a loading skeleton is shown rather than a flash of empty content.

## Edge Cases

- **Timezone**: "Today" is computed in the browser's local timezone, not UTC. A session logged at 23:00 local time must appear as today's session.
- **Multiple sessions same day**: By design only one session exists per `day_num` (document ID). The date → day_num mapping must use the session with the matching calendar date.
- **Pain block indicator**: If `pain_block_remaining > 0` for any lift, the `/today` view should surface an advisory alongside the pain indicator.

## OpenAPI Spec

Not applicable — this view reads directly from Firestore via the Firebase client SDK using security rules for access control.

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
  updated_at    timestamp [not null]
}

Table session_lifts {
  id             varchar  [pk]
  session_doc_id varchar  [not null, ref: > sessions.doc_id]
  uid            varchar  [not null, ref: > users.uid]
  lift_id        varchar  [not null]
  pain_noted     boolean  [not null]
}

Table session_lift_sets {
  id              varchar  [pk]
  session_lift_id varchar  [not null, ref: > session_lifts.id]
  weight_kg       decimal  [not null]
  reps            integer  [not null]
}

Table lifts {
  doc_id               varchar   [pk]
  uid                  varchar   [not null, ref: > users.uid]
  lift_id              varchar   [not null]
  display_name_en      varchar   [not null]
  pain_block_remaining integer   [not null, default: 0]
}
```

## Validation Strategy

Log into the web app on a day with a session. Verify `/today` shows the correct session, all lifts, and correct sets/weights. Set `pain_flag: true` on a session in Firestore and reload — verify the pain indicator appears. Delete the session for today and reload — verify it falls back to the most recent session with a "no session today" label.
