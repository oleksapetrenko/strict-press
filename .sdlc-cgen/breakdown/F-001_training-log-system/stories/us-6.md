# US-6: Enforce Training Protocol Rules in MCP Write Tools

**Epic:** `F-001` - training-log-system

## Description

As the training protocol, I want the MCP server to enforce the Elite S&C Coach rules at the data boundary, so that protocol violations are impossible to commit regardless of how Claude or the user phrases the request.

Rules enforced: the 10/15/20 progression (rep targets gate weight increases), the no-GHD constraint (Glute-Ham Developer exercises are rejected on write), and the pain-flag two-session hard block (heavy lifts blocked for 2 sessions after any 💢 event).

## Acceptance Criteria

1. **[AC-6.1]**: **Given** a `log_session` call that includes a lift with an ID matching the GHD pattern (any lift containing `ghd` in its canonical ID), **When** the tool processes the request, **Then** it returns an error: the GHD exercise is not logged per protocol, and no write occurs.
2. **[AC-6.2]**: **Given** a lift's `pain_block_remaining` is 1 or 2, **When** `log_session` includes that lift with weight > 70% of `pr_weight_kg` and `override: false`, **Then** the tool returns an error listing the blocked lifts and the remaining block sessions.
3. **[AC-6.3]**: **Given** a lift's `pain_block_remaining` is 1 or 2, **When** `log_session` includes that lift with `override: true`, **Then** the session is written with the override flag recorded — no error.
4. **[AC-6.4]**: **Given** a lift's `rule_status` is `ready_to_progress` and `sessions_at_current_weight` >= 1, **When** `log_session` includes that lift at the same weight as before (no progression), **Then** the tool returns an advisory noting the lift is ready to progress — the session still writes (advisory, not block).
5. **[AC-6.5]**: **Given** `pain_flag_hard_block` is `true` in user settings, **When** AC-6.2's block condition is met, **Then** the tool blocks (error). **Given** `pain_flag_hard_block` is `false`, **Then** the tool issues an advisory warning but writes the session.

## Edge Cases

- **GHD detection**: The rule applies to canonical IDs, not aliases. An alias `"ghd situp"` that resolves to `glute_ham_raise` is blocked; an alias `"ghdsu"` must also map to a blocked canonical ID — not rely on substring matching of the raw input.
- **70% PR threshold**: Calculation is `weight_kg > 0.70 * pr_weight_kg`. If `pr_weight_kg` is 0 (new lift, no PR yet), the block does not apply.
- **Pain block decrements**: When a session with a previously-blocked lift is written with `override: true`, `pain_block_remaining` decrements by 1 (from 2 to 1, or 1 to 0). A session without the blocked lift also decrements.
- **Override audit**: `override: true` is stored on the `session_lifts` record so the override is visible in the athlete's history.

## OpenAPI Spec

```yaml
openapi: 3.1.0
info:
  title: MCP Protocol Enforcement (pseudo-REST)
  version: 1.0.0
paths:
  /mcp/tools/log_session:
    post:
      operationId: log_session_with_protocol
      summary: log_session with protocol-enforcement error responses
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
          description: Protocol violation — GHD lift detected or pain-block active
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/ProtocolViolationError'

components:
  schemas:
    LogSessionRequest:
      type: object
      required: [day_num, date, pain_flag, spine_flag, lifts, source]
      properties:
        day_num:
          type: integer
        date:
          type: string
          format: date
        pain_flag:
          type: boolean
        spine_flag:
          type: boolean
        lifts:
          type: object
          additionalProperties:
            $ref: '#/components/schemas/LogSessionLiftEntry'
        source:
          type: string
          enum: [mcp_chat]

    LogSessionLiftEntry:
      type: object
      required: [sets]
      properties:
        sets:
          type: array
          items:
            $ref: '#/components/schemas/LiftSet'
        pain_noted:
          type: boolean
          default: false
        override:
          type: boolean
          default: false
          description: Set to true to proceed despite a pain-block advisory

    LiftSet:
      type: object
      required: [weight_kg, reps]
      properties:
        weight_kg:
          type: number
        reps:
          type: integer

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
        advisories:
          type: array
          items:
            type: string
          description: Non-blocking protocol notes (e.g. ready_to_progress)

    ProtocolViolationError:
      type: object
      required: [error_code, message]
      properties:
        error_code:
          type: string
          enum: [GHD_BLOCKED, PAIN_BLOCK_ACTIVE]
        message:
          type: string
        blocked_lifts:
          type: array
          items:
            type: object
            required: [lift_id, reason]
            properties:
              lift_id:
                type: string
              reason:
                type: string
              pain_block_remaining:
                type: integer
```

## Data Models

```dbml
Table lifts {
  doc_id                     varchar   [pk]
  uid                        varchar   [not null, ref: > users.uid]
  lift_id                    varchar   [not null]
  weight_kg                  decimal   [not null]
  rep_target                 integer   [not null, note: '10|15|20']
  rule_status                varchar   [not null, note: 'building|controlled|ready_to_progress']
  sessions_at_current_weight integer   [not null]
  pr_weight_kg               decimal   [not null]
  last_pain_day_num          integer
  pain_block_remaining       integer   [not null, default: 0, note: '0|1|2']
  last_session_day_num       integer   [not null]
  updated_at                 timestamp [not null]
}

Table users {
  uid                  varchar [pk]
  pain_flag_hard_block boolean [not null, default: true]
  rule_strictness      varchar [not null, default: 'strict']
}

Table session_lifts {
  id             varchar  [pk]
  session_doc_id varchar  [not null, ref: > sessions.doc_id]
  lift_id        varchar  [not null]
  override       boolean  [not null, default: false, note: 'Pain-block override; stored for audit']
}

Table sessions {
  doc_id     varchar   [pk]
  uid        varchar   [not null, ref: > users.uid]
  day_num    integer   [not null]
  pain_flag  boolean   [not null, default: false]
  updated_at timestamp [not null]
}
```

## Validation Strategy

1. Attempt to log a session containing a GHD lift — verify the tool refuses with `GHD_BLOCKED`.
2. Set a lift's `pain_block_remaining` to 2 in Firestore, then log a session with that lift at 80% of its PR weight — verify `PAIN_BLOCK_ACTIVE` error.
3. Re-attempt with `override: true` — verify the session writes and `pain_block_remaining` decrements to 1.
4. Set `pain_flag_hard_block: false` for the user, attempt the pain-block case again — verify an advisory is returned but the session writes.
5. Set a lift's `rule_status` to `ready_to_progress` and log it at the same weight — verify the advisory appears in `LogSessionResponse.advisories`.
