# Flux Component Usage Rules

## Decision Tree — Always apply before implementing any UI element

```
UI element needed
  └─ Is there a wrapper in wrappers/index.ts?
       YES → Use the wrapper. Read its .tsx to confirm props.
       NO  → Is there a .flux-* CSS-only pattern?
               YES → Use the CSS pattern (see below).
               NO  → Create minimal custom component.
                     Document why no Flux equivalent exists.
```

## ALWAYS Rules

**ALWAYS** check `wrappers/index.ts` barrel before implementing any UI element

**ALWAYS** read the wrapper's `.tsx` file to confirm available props and their accepted values before using it

**ALWAYS** use `FluxCard` for any card-style container — never a custom `<div>` with `box-shadow` or `border-radius`

**ALWAYS** use `FluxBadge` for status indicators, labels, and pills — never a custom styled `<span>`

**ALWAYS** use `FluxButton` for all interactive buttons — never a native `<button>` with Flux CSS classes directly

**ALWAYS** use `FluxIcon` for all icons — never raw `<svg>` or `<img>` for Material Icons

**ALWAYS** use `FluxInput` / `FluxDropdown` / `FluxMultiSelect` for form controls when wrappers exist

**ALWAYS** use `FluxTooltip` for tooltips — never a custom hover overlay

**ALWAYS** use `FluxNotice` for alert/info banners — never a custom alert box

**ALWAYS** use `FluxDataTable` for designs with a header row and repeating data rows with aligned columns (tabular data). Pass `columns` and `rows` from the wrapper; do not build a custom layout with divs or raw `<table>` and do not add any custom or inline styles on the table — the wrapper handles all table styling.

**ALWAYS** use `.flux-table` on native HTML `<table>` elements only when `FluxDataTable` is not in wrappers — never a bare `<table>` without Flux table styling; do not add custom or inline styles on the table (only Flux classes and tokens). See flux skill `ui-tables.md` for clickable/selected row classes.

## NEVER Rules

**NEVER** recreate a component for which a Flux wrapper already exists

**NEVER** use `flux-btn` CSS class directly on a `<button>` when `FluxButton` wrapper exists

**NEVER** use the `iconOnly`, `leadingIcon`, or `trailingIcon` props on `FluxButton`

**NEVER** use a removed/deprecated Flux component:
- `FluxAutocomplete` → use `FluxDropdown`
- `FluxChipAutocomplete` → use `FluxMultiSelect`
- `FluxLoadingIndicator` → use `.flux-skeleton` CSS

## CSS-Only Patterns (No Wrapper)

Some Flux elements are CSS-only — they have no React wrapper in the project:

| Element | Pattern |
|---|---|
| Checkbox | `<label className="flux-form-control-inline"><input type="checkbox" />[label]</label>` |
| Radio | `<label className="flux-form-control"><input type="radio" />[label]</label>` |
| Loading skeleton | `<div className="flux-skeleton" />` |
| Native button (fallback) | `<button className="flux-btn flux-btn-primary">` — only when FluxButton wrapper unavailable |
| Icon button (CSS only) | `<button className="flux-btn flux-btn-square" aria-label="...">` + `<FluxIcon>` child |
| Table (tabular data) | Prefer `<FluxDataTable columns={...} rows={...} />` when in wrappers (no extra styles). Fallback: `<table className="flux-table">` with `.flux-clickable-row` / `.flux-selected-row` (see flux skill `ui-tables.md`) |

## When to use which: FluxDataTable vs native `<table className="flux-table">`

**Do not add custom or inline styles on the table** when using either option — use only wrapper props (FluxDataTable) or Flux classes / `.flux-element-styles` (native table). No `style={}` on `<table>`, `<thead>`, `<tbody>`, `<tr>`, `<th>`, `<td>` beyond what Flux provides.

| Use this | When |
|----------|------|
| **FluxDataTable** | It's in wrappers and the design is a **data grid**: header + repeating data rows with aligned columns. Use `columns` and `rows`; optional `sortable`, `onSortChange`, `onRowClick`, `selectionMode`. No custom styles — wrapper handles all table styling. |
| **Native `<table className="flux-table">`** | (1) FluxDataTable is **not** in wrappers, or (2) the table is **highly custom** (complex cell markup, custom render per cell that doesn't fit columns/rows), or (3) it's a **simple/static** table (e.g. key-value inside a card, few rows, no sort/select). Use `<thead>`/`<tbody>`, `<tr>`/`<td>`; for clickable rows add `.flux-clickable-row` on `<tr>`, for selected state add `.flux-selected-row`. You can also style all tables in a section with `.flux-element-styles` on a parent. No custom styles on the table — only Flux classes and tokens. |

## FluxButton — Variant / Size / Shape Matrix

Read from `wrappers/FluxButton/FluxButton.tsx`. Common values:

| Prop | Values |
|---|---|
| `variant` | `"primary"` \| `"secondary"` \| `"tertiary"` \| `"danger"` |
| `size` | `"sm"` \| `"md"` \| `"lg"` |
| `shape` | `"default"` \| `"square"` \| `"round"` |

Always verify against the actual wrapper file — values may differ.

## FluxBadge — Variant Reference

Common variants (verify against wrapper):

| Variant | Use case |
|---|---|
| `success` | Active, confirmed, complete |
| `warning` | Pending, exception, needs attention |
| `error` | Failed, invalid, rejected |
| `neutral` | Inactive, default, no status |
| `info` | Informational label |

## Styling: No inline style — classes and tokens only

**No inline `style={}`** for layout, spacing, typography, or colors — use Flux CSS classes and design tokens only. Use `style={}` only when no Flux class exists (e.g. truncation, dynamic width) and then use `var(--flux-*)` tokens; document each remaining use. **For tables: use only Flux** — FluxDataTable or `<table className="flux-table">` with Flux classes; do not introduce a custom CSS class for table styling. Custom CSS class only in **extreme cases** when there is no Flux class at all (not for tables). See `references/styling.md` for the full audit.

## Refactoring Checklist — Flux Reuse

After implementation, scan every file and verify:

- [ ] **No inline style** — layout, spacing, typography, and colors use Flux CSS classes and design tokens only; `style={}` only where no Flux class exists, then use `var(--flux-*)` tokens; each remaining use documented (see Styling section above; target ≤3 per file)
- [ ] **Tables: only Flux** — no custom table CSS; use FluxDataTable or `.flux-table` + Flux classes
- [ ] No custom `<div>` with `box-shadow` when `FluxCard` was available
- [ ] No custom badge `<span>` when `FluxBadge` was available
- [ ] No native `<button>` when `FluxButton` was available
- [ ] No raw SVG when `FluxIcon` was available
- [ ] No recreated tooltip when `FluxTooltip` was available
- [ ] No list of div rows with aligned columns when `FluxDataTable` is in wrappers — use `<FluxDataTable columns rows />` instead
- [ ] No bare `<table>` without `className="flux-table"` (and prefer FluxDataTable when available)
- [ ] No custom or inline styles on table elements when using FluxDataTable or `<table className="flux-table">` — only wrapper props or Flux classes/tokens
- [ ] Every `FluxIcon` has `v2`
- [ ] No `iconOnly`, `leadingIcon`, or `trailingIcon` props used
- [ ] All Flux CSS classes used instead of inline styles for layout/spacing/typography
