# Table Column Rules — qa-test-case-creator

Apply Step 7 when the story describes a **data table or list with columns**.

---

## Part a — Enumerate all columns

List every column visible in the table (from AC or design). For each column, record:
- Column key / label
- Sortable? (yes/no)
- Filterable? (yes/no)
- Has special rendering? (status badge, icon, link, truncation)

---

## Part b — Sort TCs per column

For every sortable column, generate:
1. Click column header → rows sorted ASC; API called with sort param (use actual param name from OpenAPI spec, e.g. `sort_by=[col]&sort_order=asc`)
2. Click again → rows sorted DESC; API called with desc value
3. Sort indicator (arrow) reflects current direction

> **Param names**: always use the actual query param names from the OpenAPI spec. Never assume `sort_by`/`sort_order` — they may be `sortField`, `order_by`, `orderDirection`, etc.

Do NOT group columns into a single TC — each column gets its own TC pair.

After per-column sort TCs, add one boundary TC: verify that ONLY columns whose key appears in the `sort_by` enum (or equivalent param) show sort UI — any column not in the enum must not have a sort indicator or respond to sort clicks.

### Multi-sort (only if mentioned in AC or visible in design)

| Scenario | TC description |
|---|---|
| Two columns sorted simultaneously | Sort col A ASC, then add col B DESC; verify both sort indicators active; API called with `sort_by=colA,colB&sort_order=asc,desc` (or equivalent per spec) |
| Sort priority order | Col A is primary, col B is secondary — rows with same col A value ordered by col B |
| Remove one sort | Remove col B sort → only col A active; API called without col B params |
| Multi-sort with pagination | Multi-sort params persist across page navigation |
| Multi-sort limit | If table has a max sortable columns limit (e.g. max 2), adding a 3rd replaces oldest or shows warning |

If multi-sort is **not mentioned** in the AC and not visible in design: skip entirely — do not invent the feature.

---

## Part c — Filter TCs per column

For every filterable column, generate:
1. Enter valid filter value → rows filtered; API called with correct filter param
2. Enter value with no matches → empty state shown
3. Clear filter → all rows return; API called without filter param
4. Enter invalid/boundary value (if free text) → validation or no crash

---

## Part d — Column rendering assertions

For every column with special rendering (badge, icon, link, truncation), add a TC asserting:
- The rendered element is present for the expected data value
- All distinct render states are covered (e.g. every status badge color)

**Source**: `Table Column: [Column Name] — sort/filter/render`
