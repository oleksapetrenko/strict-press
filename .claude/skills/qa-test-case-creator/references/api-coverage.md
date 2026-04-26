# API Coverage Rules — qa-test-case-creator

## Negative Path Analysis (Step 5)

For every API endpoint referenced in the story, generate TCs covering failure responses.
Do NOT skip even if the AC only describes the happy path.

### Step 1 — Extract statuses from the OpenAPI spec

If the story contains an OpenAPI spec (always preferred), read the `responses:` block for each endpoint.
Use **only the statuses documented in the spec** — do not invent statuses that aren't there.

```
responses:
  200: ...
  400: ...   ← generate TC
  401: ...   ← generate TC
  404: ...   ← generate TC
```

If the spec has no error responses documented — skip negative path TCs for that endpoint.

### Step 2 — Determine UI reaction for each status

For each error status, determine the Expected UI behavior (in priority order):
1. AC explicitly describes the error state → use it verbatim
2. Design/mockup shows an error state → use it
3. Neither specifies → mark as `[!] NEEDS CLARIFICATION: UI behavior for [status] not defined`

Do NOT invent UI behavior. If it's not in the AC or design, flag it.

**TC prerequisite**: add a setup step describing the mock: "Mock [METHOD /path] to return [status]". For timeout, describe it as "abort the request".

**Tag**: `@api-negative`
**Source**: `API Response: [METHOD /path] → [status]`

---

## Network Timeout (Step 5 — always required)

For every endpoint that loads data into a UI view, generate one TC simulating a network timeout — regardless of whether the spec documents it.

Timeout is a resilience concern, not an API contract concern. It is not spec-dependent.

- **TC prerequisite**: "Mock [METHOD /path] to abort / not respond (simulate network timeout)"
- **Expected**: Loading indicator stops; an error or timeout message is shown; the page does not crash or hang indefinitely
- If AC/design describe the exact error UI → use that. If not → `[!] NEEDS CLARIFICATION: timeout UI behavior not defined`

**Tag**: `@api-negative`
**Source**: `API Response: [METHOD /path] → timeout`

---

## Empty State Response (Step 5 — additional)

For every endpoint that returns a list or collection, generate one TC where the API returns `200` with an empty payload (`[]` or `{}`).

- **TC prerequisite**: "Mock [METHOD /path] to return 200 with empty body `[]`"
- Determine Expected UI from AC/design (empty state message, illustration, hidden pagination, etc.)
- If not described → mark as `[!] NEEDS CLARIFICATION: empty state UI not defined`

**Tag**: `@empty-state`
**Source**: `API Response: [METHOD /path] → 200 (empty)`

---

## Request Payload Assertions (Step 6)

For every user action that triggers an API call (form submit, filter change, sort click, page change, button click), assert the **outgoing request** matches the contract.

| Element | What to check |
|---|---|
| HTTP method | Correct verb (POST not GET, PATCH not PUT) |
| URL path | Correct endpoint including path params (e.g. `/api/items/[id]`) |
| Query params | Correct keys and values sent — use actual param names from OpenAPI spec (e.g. `?sort_by=name&sort_order=asc&page=2` is illustrative only) |
| Request body | All required fields present with correct values and types |
| Auth header | `Authorization: Bearer [token]` present — **only if the story or OpenAPI spec explicitly defines authentication** (e.g. `security:` block in spec, or AC/description mentions auth/login/token). If not mentioned in the story → skip auth header assertion entirely. |
| Content-Type | `application/json` where required |

**Tag**: `@request-payload`
**Source**: `Request Payload: [trigger action] → [METHOD /path]`
