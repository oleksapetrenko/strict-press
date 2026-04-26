# US-5: Log a Training Session via Natural Language

**Epic:** `F-001` - training-log-system

## Description

As an athlete, I want to describe a training session to Claude in natural language (Ukrainian or English), so that the session is parsed, validated, and written to Firestore without me filling in a form.

Claude parses the natural language, calls the `log_session` MCP write tool with a structured payload, and the server writes the `SessionDocument` and updates the relevant `LiftDocument` records atomically.

## Acceptance Criteria

1. **[AC-5.1]**: **Given** a natural language description of a session, **When** the `log_session` tool is called with a valid payload, **Then** a `SessionDocument` is written to `/users/{uid}/sessions/{day_num}` and the tool returns the written day_num.
2. **[AC-5.2]**: **Given** a session payload with lifts, **When** `log_session` succeeds, **Then** each referenced `LiftDocument` at `/users/{uid}/lifts/{lift_id}` is updated: `weight_kg`, `rep_target`, `rule_status`, `sessions_at_current_weight`, and `updated_at`.
3. **[AC-5.3]**: **Given** a session payload where `day_num` already exists in Firestore, **When** `log_session` is called, **Then** the tool returns an error asking Claude to confirm before overwriting.
4. **[AC-5.4]**: **Given** a session payload missing required fields (day_num, date), **When** `log_session` is called, **Then** the tool returns a validation error listing the missing fields — no Firestore write occurs.
5. **[AC-5.5]**: **Given** a lift name in Ukrainian (e.g., `присідання`), **When** `log_session` is called, **Then** the alias is resolved to the canonical ID (`back_squat`) before writing to Firestore.
6. **[AC-5.6]**: **Given** a session with `pain_flag: true`, **When** `log_session` succeeds, **Then** the affected lift's `last_pain_day_num` and `pain_block_remaining` are updated accordingly.

## Edge Cases

- **Concurrent day_num**: Two rapid calls with the same day_num — use a Firestore transaction on the session document to detect the collision and return an error.
- **PR update**: A lift set exceeds the existing `pr_weight_kg` → update `pr_weight_kg`, `pr_date`, `pr_day_num` in the LiftDocument.
- **New lift**: A canonical lift ID that has no existing LiftDocument → create one with `sessions_at_current_weight: 1`, `rule_status: 'building'`, and the current session's weight as `pr_weight_kg`.
- **Empty lifts map**: A session with zero lifts is valid (rest day with notes) — `pain_flag` and `spine_flag` can still be set.

## OpenAPI Spec

```yaml
openapi: 3.1.0
info:
  title: MCP Write Tools — Log Session (pseudo-REST)
  version: 1.0.0
paths:
  /mcp/tools/log_session:
    post:
      operationId: log_session
      summary: Write a new training session to Firestore
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/LogSessionRequest'
      responses:
        '200':
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/LogSessionResponse'
        '400':
          description: Validation error — missing required fields or invalid values
        '409':
          description: day_num collision — session already exists for this day

components:
  schemas:
    LogSessionRequest:
      type: object
      required: [day_num, date, pain_flag, spine_flag, lifts, source]
      properties:
        day_num:
          type: integer
          minimum: 1
        date:
          type: string
          format: date
        warmup:
          type: string
          nullable: true
        wod:
          type: string
          nullable: true
        notes:
          type: string
          nullable: true
        pain_flag:
          type: boolean
        spine_flag:
          type: boolean
        symptom_notes:
          type: string
          nullable: true
        lifts:
          type: object
          additionalProperties:
            $ref: '#/components/schemas/LogSessionLiftEntry'
        source:
          type: string
          enum: [mcp_chat]
        force_overwrite:
          type: boolean
          default: false
          description: If true, overwrites an existing session with this day_num

    LogSessionLiftEntry:
      type: object
      required: [sets]
      properties:
        sets:
          type: array
          items:
            $ref: '#/components/schemas/LiftSet'
          minItems: 1
        pain_noted:
          type: boolean
          default: false
        override:
          type: boolean
          default: false

    LiftSet:
      type: object
      required: [weight_kg, reps]
      properties:
        weight_kg:
          type: number
          format: float
          minimum: 0
        reps:
          type: integer
          minimum: 1

    LogSessionResponse:
      type: object
      required: [day_num, lifts_updated]
      properties:
        day_num:
          type: integer
        lifts_updated:
          type: array
          items:
            type: string
          description: Canonical lift IDs whose LiftDocuments were updated
        pr_achieved:
          type: array
          items:
            type: string
          description: Canonical lift IDs where a new PR was set in this session
```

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
  source         varchar        [not null, note: 'mcp_chat|migration|manual']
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
  doc_id                     varchar   [pk]
  uid                        varchar   [not null, ref: > users.uid]
  lift_id                    varchar   [not null]
  weight_kg                  decimal   [not null]
  rep_target                 integer   [not null]
  rule_status                varchar   [not null]
  sessions_at_current_weight integer   [not null]
  pr_weight_kg               decimal   [not null]
  pr_date                    timestamp [not null]
  pr_day_num                 integer   [not null]
  last_pain_day_num          integer
  pain_block_remaining       integer   [not null, default: 0]
  last_session_day_num       integer   [not null]
  updated_at                 timestamp [not null]
}
```

## Validation Strategy

Using Claude Desktop with MCP connected to a test Firebase project: describe a session ("Today I did session 230: back squat 75kg x 10, deadlift 100kg x 15, no pain"). Verify the session document appears in Firestore with correct fields. Verify the `back_squat` LiftDocument has updated `last_session_day_num` and `sessions_at_current_weight`. Try logging the same day_num again without `force_overwrite` — verify the tool reports a conflict. Describe a session with a Ukrainian lift name — verify it maps to the correct canonical ID.
