# Classify and Tag — qa-test-case-creator

## Priority → Tag Mapping

| Priority | Meaning | Base Tag | Additional Tags |
|----------|---------|----------|-----------------|
| P0 (Critical) | Core functionality, blocker if fails | `@smoke` | + `@api` / `@e2e` if applicable |
| P1 (High) | Important features, major user flows | `@regression` | + `@api` / `@e2e` if applicable |
| P2 (Medium) | Secondary features, edge cases | `@extended` | + `@api` / `@integration` if applicable |
| P3 (Low) | Nice-to-have, minor edge cases | `@extended` | + type tags |

---

## Test Type Rules

| Characteristics | Type |
|---|---|
| User interaction, form, navigation, visual | `UI` |
| HTTP request/response contract | `API` |
| Multi-component interaction | `Integration` |
| Multi-screen user journey | `E2E` |

---

## Special Tags (added by new steps)

| Tag | When to apply |
|---|---|
| `@api-negative` | API error response TCs (400/401/403/404/409/422/500/timeout) |
| `@empty-state` | TC where API returns 200 with empty data (`[]` or `{}`) to verify empty state UI |
| `@request-payload` | Outgoing request body/params/headers assertion TCs |

---

## Step Format Rules by Tag

These rules define exactly how Step 1 Action must be written for special-tagged TCs. The generator uses Step 1 literally — ambiguous or compound phrasing breaks automation.

| Tag | Step 1 Action — MUST write | Step 1 Action — NEVER write |
|---|---|---|
| `@empty-state` | `Mock API to return empty response: {"data": [], "pagination": {"total": 0, "page": 1, "page_size": 10, "total_pages": 0}}` (adjust schema to match spec) | "Navigate to page when no data exists" / "when no containers exist (or mock API...)" / any OR condition |
| `@api-negative` | `Mock API to return [4xx/5xx/timeout] response for [endpoint]` | "Send [METHOD] request" / "Submit form with invalid data" as the mock setup step |
| `@request-payload` | `[Concrete UI action that triggers the call] — e.g. "Click the Name column header"` | "Send GET /containers with params sort_by=name" / "Call API with..." — these are not UI actions |

**For `@empty-state` and `@api-negative`**: mock setup is Step 1, navigation is Step 2. The generator translates Step 1 directly into `page.route()`.

**For `@request-payload`**: the TC describes a UI flow (click/submit) and then asserts the outgoing request. Test Type stays `UI`, not `API`.
