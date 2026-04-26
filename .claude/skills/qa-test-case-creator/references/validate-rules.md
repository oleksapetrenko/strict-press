# Validate Rules — qa-test-case-creator

## Quality Checks

| Check | Rule |
|-------|------|
| Atomic coverage | Every **atomic assertion** within every AC has ≥1 test case — not just every AC |
| Cross-AC coverage | Every cross-AC interaction identified in Step 2 has a TC |
| Undefined behaviors | Every undefined action behavior has a TC flagged with `[!] NEEDS CLARIFICATION` |
| API enum coverage | Every enum value for every API parameter is explicitly tested or flagged `[MISSING]` |
| API negative paths | Every endpoint has TCs for relevant 4xx/5xx/timeout responses |
| Request payload coverage | Every UI action that triggers an API call has a TC asserting the outgoing request |
| Table column sort coverage | Every sortable column has individual ASC + DESC TCs with API request assertion |
| Table column filter coverage | Every filterable column has individual TCs: valid input, no match, clear |
| Table column render coverage | Every column with special rendering has a TC asserting each render state |
| Traceability | Every TC maps to a criterion, interaction, or explicit edge case (no orphans) |
| Uniqueness | No duplicate IDs or duplicate test logic |
| Fields | All TCs have Priority, Type, Tags assigned |
| Clarity | Steps are actionable; results are measurable; test data is concrete |
| Completeness | API section present if spec referenced; Execution Notes included with specific prerequisites |
| Data requirements — pagination | If spec has any parameter that controls items-per-page (e.g. `page_size`, `limit`, `per_page`), minimum data count = max(that enum's values) + 1 (e.g. values [10,25,50] → minimum 51 records) |

---

## Auto-fix Rules

Apply silently, then re-validate:

- Missing priority → P2
- Missing type → infer from steps (UI action = `UI`, HTTP call = `API`, multi-screen = `E2E`)
- Missing tags → derive from priority + type using rules in `references/classify-and-tag.md`
- Duplicate or non-sequential TC ID → renumber ALL TCs sequentially 001, 002, 003… preserving document order
- Missing test data → add typed placeholder from `references/source-conventions.md`
- Vague step → rewrite to be specific and actionable
- Missing expected result → infer from step intent
- Visual attribute mentioned in AC but not in any TC step → add step asserting the visual property
- `@empty-state` TC: Step 1 is navigation, contains an OR condition, or mixes mock + navigation in one step → split: rewrite Step 1 as `Mock API to return empty response: {"data": [], "pagination": {"total": 0, "page": 1, "page_size": 10, "total_pages": 0}}` (adjust schema to match spec), move navigation to Step 2
- `@api-negative` TC: Step 1 describes a UI action or form submission instead of mock setup → rewrite Step 1 as `Mock API to return [4xx/5xx/timeout] response for [endpoint]`, move the UI action to Step 2
- `@request-payload` TC: Step 1 describes a direct HTTP call (e.g. "Send GET /containers with params...") → rewrite Step 1 as the concrete UI action that triggers the request (e.g. "Click the Name column header")
