---
name: qa-test-case-creator
description: Derives executable test cases from user story files with atomic assertion decomposition, cross-AC interaction analysis, and undefined behavior flagging. Produces comprehensive test suite documents with per-value API contract coverage.
metadata:
  version: 2.2.0
---

# QA Test Case Creator

Generates test suite documents from user story files with full AC, Edge Cases, Validation Strategy, and OpenAPI Spec coverage.

## Core Principles

- **STRICT ORDER** — Execute all 5 tasks sequentially: COLLECT → ANALYZE → GENERATE → VALIDATE → DELIVER. Create a task list and prefix every task subject with `[test-cases]` (e.g. `[test-cases] Collect`, `[test-cases] Analyze`) so sub-agent tasks are distinguishable from parent orchestrator tasks in the terminal.
- **MARKDOWN ONLY** — Output ONLY markdown. NEVER create DOCX, PDF, PPTX, HTML.
- **LOCAL STORAGE** — All files to `.playwright-output/` in workspace.
- **NAMING CONVENTION** — `[story-id]-[feature-slug].md` (lowercase, kebab-case, max 30 chars for slug).
- **COMPLETE COVERAGE** — Every **atomic assertion** within every AC must map to at least one test case — not just every AC.
- **API COVERAGE** — Every enum value explicitly covered or flagged; every endpoint has negative path TCs.

---

## Workflow — 5 Tasks

### Task 1 — COLLECT

**Purpose**: Load story file and template.

1. Read story file from provided path
2. Read template from `assets/test-case.template.md`
3. Extract: Story ID, Feature name, Acceptance Criteria, Edge Cases, Validation Strategy, OpenAPI Spec (if present)
4. Copy story to `.playwright-output/stories/[STORY_ID].md`

**Gate**:
```
[OK] Story loaded + template loaded + story copied → Task 2
[ERROR] Story file missing or unreadable → report error and stop
```

---

### Task 2 — ANALYZE

**Purpose**: Break requirements into typed, tagged, prioritized scenarios at **atomic assertion level**.

#### Step 1 — Decompose each AC into atomic assertions

Split every AC into its smallest individually-verifiable statements.
→ Rules and example: `references/decomposition-rules.md`

#### Step 1b — Derive TCs from Edge Cases and Validation Strategy

For every item in **Edge Cases** and every bullet in **Validation Strategy**:
1. Check if it is already fully covered by a TC derived from AC in Step 1.
2. If NOT fully covered — generate a separate TC with source `Edge Case: [description]` or `Validation Strategy: [description]`.
3. Pay special attention to: state persistence after refresh/navigation, multi-step flows, conditional rendering, and any item containing "verify", "test", "assert", "check", or "restore".

**Do NOT merge distinct scenarios into one TC** — e.g. "URL params updated" and "state restored on reload" are two separate TCs even if they come from the same Edge Case bullet.

#### Step 2 — Identify cross-AC interaction scenarios

Ask: **"Which combinations of two or more ACs produce a scenario that neither covers alone?"**

##### Example — interaction patterns to sanity-check

Use the table below as an **illustrative prompt**, not a mandatory row-by-row checklist: map each idea to the story’s ACs, UI, and OpenAPI only where it applies.

| Combination | Scenario to consider |
|---|---|
| Sort + Pagination | Sort order preserved when navigating between pages |
| Page size + Pagination | Changing page size on page > 1 resets to page 1 |
| Empty state + Pagination | Pagination controls hidden/disabled when data is empty |
| Filter + Pagination | Filter persists across pages |
| Sort/Filter + Data change | Sort/filter resets when data changes |
| Action menu item + Navigation | Each menu action leads to correct destination |
| Multiple filters | Both filters active simultaneously — generate only if AC/design shows 2+ filterable columns |
| Search + Sort | Search results are sortable |
| Table + Sort + Filter | Sort applied within filtered result set (per-column individual coverage → Step 7) |
| Combined query params | If description or edge cases mention AND logic or combined behavior → generate one TC with ALL query params from the OpenAPI spec on that endpoint active simultaneously |

Document each as a separate TC with source `AC-X.Y + AC-X.Z (interaction)`.

#### Step 3 — Flag undefined behaviors

For every interactive element in the AC, check: **"Is the behavior on click/interaction fully described?"**

- If not: generate a TC shell with source `AC-X.Y (behavior undefined)`, mark Expected with `[?] NEEDS CLARIFICATION:`
- Do NOT skip — undefined behaviors must be visible in output
- Do NOT flag: obvious behavior, behavior defined in another AC, purely decorative elements

#### Step 4 — Expand API enum coverage

For every `enum` in the OpenAPI spec — both **query parameters** AND **response schema fields** — list every value, verify each has a TC, flag uncovered as `[MISSING]`.
Do NOT group enum values — test each individually.

**Scope includes ALL enums in the spec**, for example:
- Query param enum with *N* values (e.g. sort field, filter mode) → *N* TCs — one per value
- Binary query enum (e.g. `asc` / `desc`, `true` / `false`) → 2 TCs
- Top-level response schema enum (e.g. entity state, severity) → one TC per enum member
- Nested response path where a property is an enum (e.g. `items[].kind`) → one TC per enum member

**Example** — `ContainerStatus` enum in response schema:
> `status` enum: [created, active, maintenance, inactive]
> → Generate 4 separate TCs: TC-XXX (created), TC-YYY (active), TC-ZZZ (maintenance), TC-AAA (inactive)

Each TC verifies that the specific enum value is rendered correctly (correct color, icon, label, etc. per AC).

#### Step 4b — UI-to-API Enum Boundary Check

For every API enum parameter that drives a UI control set (sort headers, dropdown options, tabs, toggles, etc.): verify the UI does NOT expose values that are absent from the spec enum. A UI control whose value is not in the spec enum will produce a 4xx when triggered.

Cross-reference: spec enum values ↔ UI controls described in the AC. For each UI control value missing from the spec → generate a TC with Expected result as **FAIL**: "UI must NOT expose this control — value is absent from spec enum and will cause a 4xx error". If no mismatches → generate one TC asserting no out-of-spec controls exist.

---

#### Step 5 — API Negative Path Analysis

For every API endpoint, generate TCs for failure responses documented in the spec `responses:` block only. If none documented — skip.
→ Rules: `references/api-coverage.md`

#### Step 6 — Request Payload Assertions

For every UI action that triggers an API call, assert the outgoing request matches the contract (method, URL, params, body, auth header).
→ Assertion checklist + coverage rules: `references/api-coverage.md`

#### Step 7 — Table Column Exhaustive Coverage

If the story describes a data table: enumerate all columns, generate sort TCs per column (+ multi-sort if in AC), filter TCs per column, rendering assertions per column.
→ Full rules: `references/table-column-rules.md`

#### Step 8 — Classify and tag

Assign Test Type (`UI` | `API` | `Integration` | `E2E`), Priority (P0–P3), and test tags.
→ Mapping tables: `references/classify-and-tag.md`

**Gate**:
```
[OK] All atomic assertions identified (Step 1)
[OK] Edge Cases + Validation Strategy → TCs where not covered by AC; distinct scenarios not merged (Step 1b)
[OK] All cross-AC interactions documented (Step 2)
[OK] All undefined behaviors flagged (Step 3)
[OK] All API enum values accounted for, per value (Step 4)
[OK] UI controls align with spec enums — no out-of-spec values exposed (Step 4b)
[OK] All API negative paths from spec covered, or flagged if none (Step 5)
[OK] All outgoing request payloads asserted (Step 6)
[OK] All table columns covered individually: sort + filter + render (Step 7)
[OK] All scenarios typed, prioritized, tagged (Step 8)
```

---

### Task 3 — GENERATE

**Purpose**: Populate template with analyzed test data, grouped by AC sections.

1. Take the template from Task 1
2. Replace header placeholders: `[Epic ID]: [Epic Title]`, `[Story ID] — [Story title]`, `[YYYY-MM-DD]`
3. **Group TCs under AC section headers** (critical for downstream automation):
   - For each AC: add a `## AC-X.Y — [AC title from story]` section header
   - Place all TCs with `Source: AC-X.Y` under that section
   - After all AC sections, add these grouping sections in order (only if TCs exist for them):
     - `## Cross-AC Interactions` — TCs with source `AC-X.Y + AC-X.Z (interaction)`
     - `## Edge Cases` — TCs with source `Edge Case: [name]`
     - `## Validation Strategy` — TCs with source `Validation Strategy`
     - `## API Contract` — TCs with source `API Contract: [param]`
     - `## API Response` — TCs with source `API Response: [METHOD /path] → [status]`
     - `## Request Payload` — TCs with source `Request Payload: [trigger] → [METHOD /path]`
   - TCs with `(behavior undefined)` or `(inverse)` stay under their parent AC section
4. For each TC block:
   - Format: `TC-[STORY_ID]-[N]` (uppercase, zero-padded 3 digits)
   - Include: **Source**, **Priority**, **Type**, **Tags**, Steps table (Step | Action | Expected)
   - → Source field values: `references/source-conventions.md`
5. Add conditional sections: **API Contract Coverage** and **OpenAPI Spec** (only if spec present), **Execution Notes** (always)
6. Use test data placeholders for unknown values → `references/source-conventions.md`

**Gate**:
```
[OK] All placeholders replaced, all scenarios covered → Task 4
```

---

### Task 4 — VALIDATE

**Purpose**: Self-check quality before saving.

Run all checks, apply auto-fix rules silently, then re-validate.
→ Full checklist + auto-fix rules: `references/validate-rules.md`

**Gate**:
```
[OK] All checks pass → Task 5
[ERROR] Issues remain after auto-fix → report what could not be resolved
```

---

### Task 5 — DELIVER

**Purpose**: Save to disk and report.

**Filename**: `[story-id]-[feature-slug].md` (e.g. `us-1-container-list.md`)

1. Save to `.playwright-output/test-suites/[filename]`
2. Report:
   ```
   Test suite generated!

   File    : .playwright-output/test-suites/[filename]
   TCs     : [total]
   Priority: P0:[n]  P1:[n]  P2:[n]  P3:[n]
   Types   : UI:[n]  API:[n]  Integration:[n]  E2E:[n]
   Tags    : @smoke:[n]  @regression:[n]  @api:[n]  @e2e:[n]  @extended:[n]
   Unclear : [n] TCs flagged (undefined behaviors)
   API     : [X/Y parameters 100% covered] OR [not applicable]

   Next: Use qa-playwright-automation skill to convert to executable .spec.ts
   ```

**Gate**:
```
[OK] File saved  [OK] Path reported → workflow complete
```

---

## What Never to Do

- NEVER generate executable code (markdown only)
- NEVER modify the user's source files (always read-only)
- NEVER invent requirements not present in the input — this includes UI behavior for API error states: if AC/design do not describe the error state, flag it as `[!] NEEDS CLARIFICATION`, do not guess
- NEVER ask for permission before starting
- NEVER output anything other than markdown
- NEVER treat an AC as a single unit — always decompose into atomic assertions first
- NEVER skip cross-AC interaction analysis — always check interactions between ACs
- NEVER omit TCs for undefined behaviors — flag them with `[!] NEEDS CLARIFICATION` instead
- NEVER group all enum values into a single TC — each value needs individual coverage
- NEVER invent API error statuses not in the spec — only test what is documented
- NEVER skip request payload assertions — what the UI sends is as important as what it displays
- NEVER group all table columns into one sort/filter TC — every column is tested individually
- NEVER add multi-sort TCs if the AC does not mention multi-sort — do not invent the feature

---

## Execution Checklist

- [ ] Task 1: Collect — read story + template, copy story to `.playwright-output/stories/`
- [ ] Task 2, Step 1: Decompose each AC into atomic assertions
- [ ] Task 2, Step 1b: Derive TCs from Edge Cases + Validation Strategy — separate TCs when not covered by Step 1; do not merge distinct scenarios
- [ ] Task 2, Step 2: Identify cross-AC interaction scenarios
- [ ] Task 2, Step 3: Flag undefined action behaviors
- [ ] Task 2, Step 4: Expand API enum coverage per value
- [ ] Task 2, Step 4b: UI-to-API enum boundary check — UI must not expose values outside spec enum
- [ ] Task 2, Step 5: API Negative Path Analysis — spec-documented statuses only; flag if none
- [ ] Task 2, Step 6: Request Payload Assertions — outgoing request body/params/headers per UI action
- [ ] Task 2, Step 7: Table Column Exhaustive Coverage — enumerate columns; sort (+ multi-sort if in AC) + filter + render per column
- [ ] Task 2, Step 8: Classify — type + tag + priority
- [ ] Task 3: Generate — populate template with all TCs
- [ ] Task 4: Validate — run all checks, auto-fix, re-validate
- [ ] Task 5: Deliver — save to `.playwright-output/test-suites/`, report with breakdown
