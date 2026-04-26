# US-4: Query Training Data via MCP Read Tools

**Epic:** `F-001` - training-log-system

## Description

As an athlete, I want to ask Claude about my training history in natural language, so that I can get immediate answers like "what was my last deadlift session?" or "how many sessions have I done this month?" without opening the web app.

The MCP server resolves a per-user URL token to the caller's uid and scopes all Firestore reads to that uid. Claude calls the read tools; the server returns structured data; Claude formats a natural-language reply.

## Acceptance Criteria

1. **[AC-4.1]**: **Given** a valid MCP token in the connection URL, **When** Claude calls `get_session` with a day number, **Then** the server returns the `SessionDocument` for that day scoped to the token holder's uid.
2. **[AC-4.2]**: **Given** a valid MCP token, **When** Claude calls `list_sessions` with optional date filters, **Then** the server returns a paginated list of session summaries (day_num, date, pain_flag, lift names) — never raw wod/notes text unless `include_content: true` is passed.
3. **[AC-4.3]**: **Given** a valid MCP token, **When** Claude calls `get_lift` with a canonical or aliased lift name, **Then** the server returns the `LiftDocument` for that lift, resolving the alias to canonical ID first.
4. **[AC-4.4]**: **Given** an invalid or revoked MCP token in the URL, **When** any tool is called, **Then** the server returns a 401-equivalent MCP error and no Firestore data is returned.
5. **[AC-4.5]**: **Given** a valid MCP token for user Alice, **When** Claude calls `get_session` with a day_num belonging to user Bob, **Then** the server returns a not-found error (uid scoping prevents cross-user reads, not a 403 — data simply doesn't exist under Alice's path).
6. **[AC-4.6]**: **Given** every MCP tool call, **When** it completes, **Then** an audit record `{token_id_prefix, uid, tool, ts}` is written to `/mcp_audit` — the full token is never included.

## Edge Cases

- **Token resolution latency**: Token lookup adds one Firestore read per call. Use Firestore's `get()` with Admin SDK — no caching needed at ≤10 users.
- **Alias resolution**: `get_lift("присідання")` must resolve to `back_squat` before querying Firestore.
- **list_sessions with no results**: Returns an empty array, not an error.
- **Day number collision**: Two sessions with the same day_num cannot coexist — document ID is day_num; a `.get()` returns the single document or null.

## OpenAPI Spec

MCP tools do not use REST — they use the Model Context Protocol. The tool surface below is documented as pseudo-REST for specification purposes.

```yaml
openapi: 3.1.0
info:
  title: MCP Read Tools (pseudo-REST documentation)
  version: 1.0.0
paths:
  /mcp/tools/get_session:
    post:
      operationId: get_session
      summary: Retrieve a single training session by day number
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [day_num]
              properties:
                day_num:
                  type: integer
                  minimum: 1
                include_content:
                  type: boolean
                  default: false
                  description: Include warmup/wod/notes fields
      responses:
        '200':
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Session'
        '404':
          description: Session not found for this uid

  /mcp/tools/list_sessions:
    post:
      operationId: list_sessions
      summary: List session summaries with optional filters
      requestBody:
        required: false
        content:
          application/json:
            schema:
              type: object
              properties:
                from_date:
                  type: string
                  format: date
                to_date:
                  type: string
                  format: date
                pain_flag_only:
                  type: boolean
                  default: false
                limit:
                  type: integer
                  default: 20
                  maximum: 100
                offset:
                  type: integer
                  default: 0
      responses:
        '200':
          content:
            application/json:
              schema:
                type: object
                required: [sessions, total]
                properties:
                  sessions:
                    type: array
                    items:
                      $ref: '#/components/schemas/SessionSummary'
                  total:
                    type: integer

  /mcp/tools/get_lift:
    post:
      operationId: get_lift
      summary: Retrieve lift ledger for a specific lift
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [lift_name]
              properties:
                lift_name:
                  type: string
                  description: Canonical English ID or any registered alias (Ukrainian or English)
      responses:
        '200':
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Lift'
        '404':
          description: Lift not found

  /mcp/tools/list_lifts:
    post:
      operationId: list_lifts
      summary: List all lift ledger entries for the caller
      responses:
        '200':
          content:
            application/json:
              schema:
                type: array
                items:
                  $ref: '#/components/schemas/Lift'

components:
  schemas:
    Session:
      type: object
      required: [day_num, date, pain_flag, spine_flag, source]
      properties:
        day_num:
          type: integer
        date:
          type: string
          format: date-time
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
            $ref: '#/components/schemas/SessionLiftEntry'
        source:
          type: string
          enum: [mcp_chat, migration, manual]
        created_at:
          type: string
          format: date-time
        updated_at:
          type: string
          format: date-time

    SessionSummary:
      type: object
      required: [day_num, date, pain_flag, lift_ids]
      properties:
        day_num:
          type: integer
        date:
          type: string
          format: date
        pain_flag:
          type: boolean
        lift_ids:
          type: array
          items:
            type: string

    SessionLiftEntry:
      type: object
      required: [sets, pain_noted, override]
      properties:
        sets:
          type: array
          items:
            $ref: '#/components/schemas/LiftSet'
        pain_noted:
          type: boolean
        override:
          type: boolean

    LiftSet:
      type: object
      required: [weight_kg, reps]
      properties:
        weight_kg:
          type: number
        reps:
          type: integer

    Lift:
      type: object
      required: [lift_id, weight_kg, rep_target, rule_status, pr_weight_kg, pain_block_remaining]
      properties:
        lift_id:
          type: string
        display_name_en:
          type: string
        aliases:
          type: array
          items:
            type: string
        weight_kg:
          type: number
        rep_target:
          type: integer
          enum: [10, 15, 20]
        rule_status:
          type: string
          enum: [building, controlled, ready_to_progress]
        pr_weight_kg:
          type: number
        pr_day_num:
          type: integer
        last_pain_day_num:
          type: integer
          nullable: true
        pain_block_remaining:
          type: integer
          enum: [0, 1, 2]
        last_session_day_num:
          type: integer
```

## Data Models

```dbml
Table sessions {
  doc_id         varchar   [pk]
  uid            varchar   [not null, ref: > users.uid]
  day_num        integer   [not null]
  date           timestamp [not null]
  pain_flag      boolean   [not null]
  spine_flag     boolean   [not null]
  source         varchar   [not null]
  created_at     timestamp [not null]
  updated_at     timestamp [not null]
}

Table lifts {
  doc_id               varchar  [pk]
  uid                  varchar  [not null, ref: > users.uid]
  lift_id              varchar  [not null]
  display_name_en      varchar  [not null]
  aliases              varchar[] [not null]
  weight_kg            decimal  [not null]
  rep_target           integer  [not null]
  rule_status          varchar  [not null]
  pr_weight_kg         decimal  [not null]
  pr_day_num           integer  [not null]
  last_pain_day_num    integer
  pain_block_remaining integer  [not null]
  last_session_day_num integer  [not null]
  updated_at           timestamp [not null]
}

Table mcp_tokens {
  token        varchar   [pk]
  uid          varchar   [not null, ref: > users.uid]
  issued_at    timestamp [not null]
  last_used_at timestamp
}

Table mcp_audit {
  doc_id          varchar   [pk]
  token_id_prefix varchar   [not null]
  uid             varchar   [not null, ref: > users.uid]
  tool            varchar   [not null]
  ts              timestamp [not null]
}
```

## Validation Strategy

Start the MCP server locally with a test Firebase project. Configure Claude Desktop with a test MCP URL. Ask Claude: "What was session 1?" — verify the correct document is returned. Ask: "Show me sessions where I had pain" — verify only `pain_flag: true` sessions appear. Ask about a Ukrainian lift name — verify alias resolution. Revoke the token in Firestore and re-query — verify the server returns an auth error.
