# Test Suite — [Epic ID]: [Epic Title]
**Story**: [Story ID] — [Story title]
**Generated**: [YYYY-MM-DD]

---

## AC-X.1 — [AC title from story]

### TC-[STORY_ID]-001 — [Short descriptive title]
**Source:** AC-X.1
**Priority:** P0
**Type:** UI
**Tags:** `@smoke`

| Step | Action | Expected |
|------|--------|----------|
| 1 | [Action the user or system performs] | [Observable outcome] |
| 2 | [Next action] | [Expected result] |

---

### TC-[STORY_ID]-002 — [Short descriptive title]
**Source:** AC-X.1
**Priority:** P1
**Type:** UI
**Tags:** `@regression`

| Step | Action | Expected |
|------|--------|----------|
| 1 | [Action] | [Expected result] |

---

## AC-X.2 — [AC title from story]

### TC-[STORY_ID]-003 — [Short descriptive title]
**Source:** AC-X.2
**Priority:** P1
**Type:** UI
**Tags:** `@regression`

| Step | Action | Expected |
|------|--------|----------|
| 1 | [Action] | [Expected result] |

---

## Cross-AC Interactions

### TC-[STORY_ID]-010 — [Short descriptive title]
**Source:** AC-X.1 + AC-X.2 (interaction)
**Priority:** P1
**Type:** UI
**Tags:** `@regression`

| Step | Action | Expected |
|------|--------|----------|
| 1 | [Action] | [Expected result] |

---

## Edge Cases

### TC-[STORY_ID]-015 — [Short descriptive title]
**Source:** Edge Case: [name]
**Priority:** P2
**Type:** UI
**Tags:** `@extended`

| Step | Action | Expected |
|------|--------|----------|
| 1 | [Action] | [Expected result] |

---

## Validation Strategy

### TC-[STORY_ID]-018 — [Short descriptive title]
**Source:** Validation Strategy
**Priority:** P1
**Type:** UI
**Tags:** `@regression`

| Step | Action | Expected |
|------|--------|----------|
| 1 | [Action] | [Expected result] |

---

## API Contract

### TC-[STORY_ID]-020 — [Short descriptive title]
**Source:** API Contract: [parameter_name]
**Priority:** P1
**Type:** API
**Tags:** `@regression`, `@api`

| Step | Action | Expected |
|------|--------|----------|
| 1 | [Action] | [Expected result] |

---

### TC-[STORY_ID]-021 — [Short descriptive title]
**Source:** AC-X.Y (behavior undefined)
**Priority:** P1
**Type:** UI
**Tags:** `@regression`

| Step | Action | Expected |
|------|--------|----------|
| 1 | [Action] | [?] NEEDS CLARIFICATION: [what's missing] |

---

## API Response

### TC-[STORY_ID]-025 — [Short descriptive title]
**Source:** API Response: [METHOD /path] → [status]
**Priority:** P1
**Type:** API
**Tags:** `@regression`, `@api-negative`

| Step | Action | Expected |
|------|--------|----------|
| 1 | [Action] | [Expected result] |

---

## Request Payload

### TC-[STORY_ID]-030 — [Short descriptive title]
**Source:** Request Payload: [trigger action] → [METHOD /path]
**Priority:** P1
**Type:** UI
**Tags:** `@regression`, `@request-payload`

| Step | Action | Expected |
|------|--------|----------|
| 1 | [Action] | [Expected result] |

---

### TC-[STORY_ID]-031 — [Short descriptive title]
**Source:** AC-X.Y (inverse)
**Priority:** P2
**Type:** UI
**Tags:** `@extended`

| Step | Action | Expected |
|------|--------|----------|
| 1 | [Action] | [Expected result] |

---

## API Contract Coverage

*(Include this section ONLY if OpenAPI spec is present in the story)*

| Endpoint | Parameter | Enum Values | Covered by TCs | Coverage |
|----------|-----------|-------------|----------------|----------|
| [METHOD /path] | [param_name] | [value1, value2, value3] | TC-XXX (value1), TC-YYY (value2), [MISSING]: value3 | 66% (2/3) |

**Summary**: [X/Y] parameters fully covered, [Z] parameters partially covered

---

## API Response Coverage

*(Include this section if the story has API endpoints — always include)*

| Endpoint | Status | Trigger Scenario | UI Expected Reaction | Covered by TC |
|----------|--------|-----------------|----------------------|---------------|
| [METHOD /path] | 200 | Happy path | Data displayed | TC-XXX |
| [METHOD /path] | 400 | Invalid input submitted | Field-level error shown | TC-YYY |
| [METHOD /path] | timeout | Network slow / offline | Loading stops; error shown | TC-DDD |

---

## Request Payload Coverage

*(Include this section if the story has API endpoints — always include)*

| UI Action | Endpoint | Method | Key Params/Body Fields | Auth Header | Covered by TC |
|-----------|----------|--------|------------------------|-------------|---------------|
| [e.g. Click sort on Name column] | [GET /api/items] | GET | `sort_by=name&sort_order=asc` | Bearer token *(only if auth defined in story/spec)* | TC-XXX |

---

## Table Column Coverage

*(Include this section ONLY if the story describes a data table or list)*

| Column | Sortable | Filterable | Special Render | Sort TCs | Filter TCs | Render TCs | Multi-sort |
|--------|----------|------------|----------------|----------|------------|------------|------------|
| [Column Name] | yes/no | yes/no | [badge/icon/link/none] | TC-XXX (asc), TC-YYY (desc) | TC-ZZZ (valid), TC-AAA (empty), TC-BBB (no match) | TC-CCC | [TC-DDD if in AC / N/A] |

---

## OpenAPI Spec

*(Include this section ONLY if OpenAPI spec is present in the story)*

```yaml
openapi: 3.0.0
paths:
  /api/endpoint:
    post:
      summary: [endpoint description]
      requestBody:
        content:
          application/json:
            schema:
              type: object
              properties:
                param_name:
                  type: string
                  enum: [value1, value2, value3]
      responses:
        201:
          description: Success
          content:
            application/json:
              schema:
                type: object
                properties:
                  data:
                    type: object
```

---

## Execution Notes

**Base URL**: `https://app.example.com` *(replace with actual base URL)*

### Prerequisites
- [e.g. API server running and accessible]
- [e.g. User authenticated with required role]

### Data Requirements
- [e.g. At least 3 items in mixed states]
- [e.g. Test data includes edge case scenarios]
