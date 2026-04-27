# US-6: MCP Write Tool — Data Gateway

**Epic:** `F-001` - training-log-system

## Description

As a user, I want the `log_session` MCP tool to faithfully record any training session I describe to Claude, so that all data — including sessions with pain flags, GHD exercises, or unusual weights — is stored accurately in Firestore and available as context for Claude's future reasoning.

The MCP server is a **data gateway**, not a policy enforcer. Coaching rules (progression guidance, pain interpretation, GHD protocol) belong in Claude's system prompt — not in the application layer. The tool stores what Claude tells it to store.

## Acceptance Criteria

1. **[AC-6.1]**: **Given** a `log_session` call with any lift IDs (including `glute_ham_raise`) and valid sets, **When** the tool processes the request, **Then** the session is written to Firestore with all lifts intact and `source: 'mcp_chat'`.

2. **[AC-6.2]**: **Given** a session with `pain_flag: true` and `pain_noted: true` on specific lifts, **When** the tool processes the request, **Then** all fields are stored as metadata — no write is blocked based on pain state.

3. **[AC-6.3]**: **Given** a `day_num` that already exists in Firestore, **When** `log_session` is called without `force_overwrite: true`, **Then** the tool returns `DAY_NUM_COLLISION`. **When** called with `force_overwrite: true`, **Then** the existing session is overwritten.

4. **[AC-6.4]**: **Given** any valid session, **When** the tool writes it, **Then** each lift's `LiftDocument` is updated (weight_kg, rep_target, rule_status, sessions_at_current_weight, PR fields, pain state, last_session_day_num).

5. **[AC-6.5]**: **Given** a successful write, **When** the tool returns, **Then** the response includes `{ ok: true, day_num, lifts_updated: string[], pr_achieved: string[] }`.

## Data recorded

- `pain_flag`, `spine_flag` — session-level metadata
- `pain_noted`, `override` — per-lift metadata; stored for Claude's contextual reasoning in future sessions
- `source: 'mcp_chat'` — identifies writes coming from Claude Desktop

## OpenAPI Spec

```yaml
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
        force_overwrite:
          type: boolean
          default: false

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
          description: Metadata — this lift was performed despite pain
        override:
          type: boolean
          description: Metadata — user explicitly chose to proceed

    LiftSet:
      type: object
      required: [weight_kg, reps]
      properties:
        weight_kg:
          type: number
        reps:
          type: integer

    LogSessionOk:
      type: object
      required: [ok, day_num, lifts_updated, pr_achieved]
      properties:
        ok:
          type: boolean
          enum: [true]
        day_num:
          type: integer
        lifts_updated:
          type: array
          items:
            type: string
        pr_achieved:
          type: array
          items:
            type: string

    LogSessionError:
      type: object
      required: [ok, error_code, message]
      properties:
        ok:
          type: boolean
          enum: [false]
        error_code:
          type: string
          enum: [DAY_NUM_COLLISION]
        message:
          type: string
```

## Validation Strategy

1. Log a session with `glute_ham_raise` — verify it writes successfully.
2. Log a session with `pain_flag: true` and `pain_noted: true` on lifts — verify it writes without error.
3. Log the same `day_num` twice without `force_overwrite` — verify `DAY_NUM_COLLISION`.
4. Re-submit with `force_overwrite: true` — verify the session is overwritten.
5. Verify `LiftDocument` is updated correctly after each write.
