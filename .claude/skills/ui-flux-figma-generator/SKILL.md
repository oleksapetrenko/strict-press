---
name: ui-flux-figma-generator
description: Generate a React component from a Figma design using the Flux Design System. Self-bootstraps by scanning the project's wrappers directory and loading Flux docs (local references or the flux skill). Automatically maps Figma elements to real available wrappers, implements with maximum Flux CSS class reuse, audits and replaces inline styles with Flux classes, and validates in the browser.
---

# UI Flux Figma Generator

## Overview

Give this skill a Figma URL. It will:

1. **Self-bootstrap** — scan available React wrappers + load Flux docs (local references or `flux` skill)
2. **Extract all Figma variants** — screenshot and analyze every state
3. **Map** every Figma element to a real available wrapper or CSS utility
4. **Implement** the component with maximum Flux reuse
5. **Style audit** — replace every `style={}` that has a Flux class equivalent
6. **Validate** in browser

## When to Use

- ✅ You have a Figma URL and want a React component
- ✅ You want the skill to discover available wrappers by itself
- ✅ You want to ensure all inline styles are replaced with Flux classes

## Workflow

**CRITICAL RULE**: When this skill is invoked, immediately create the following task structure.

**When unsure about the task**: If you are not sure you understood the request correctly (e.g. which Figma frame to use, scope of the component, which variants to support) — **ask the user** before implementing. Do not guess.

1. **Task 1 — BOOTSTRAP**: Resolve Flux context (wrappers + CSS classes + compile rules)
2. **Task 2 — FIGMA EXTRACT**: Get design, screenshot all variants
3. **Task 3 — MAP**: Map Figma elements to real wrappers / CSS classes
4. **Task 4 — IMPLEMENT**: Generate component files
5. **Task 5 — REFACTOR**: Maximize Flux reuse + replace `style={}` with Flux classes
6. **Task 6 — RULES VALIDATION**: Validate all files against compiled rules table
7. **Task 7 — VALIDATE**: Browser validation

---

### Task 1 — BOOTSTRAP

**Purpose**: Build Flux context — wrapper map + complete CSS class knowledge — before any implementation begins.

**CRITICAL GATE**: Do NOT proceed to Task 2 until both sources below are confirmed loaded:
- ✅ **Wrapper map** (from project wrappers directory)
- ✅ **Flux CSS/component docs** (from local references OR `flux` skill)

**How to execute**:

#### Step 1: Locate wrappers directory

```bash
find . -maxdepth 6 -type d -name "wrappers" 2>/dev/null | grep -v node_modules | head -3
```

Pick the one inside the frontend `src/` tree. Save as `$WRAPPERS_DIR`.

#### Step 2: Scan wrappers → build wrapper map

```bash
ls "$WRAPPERS_DIR"
```

Read `$WRAPPERS_DIR/index.ts` (barrel export) — canonical list of exported wrapper names.

For each wrapper, read its `.tsx` file to extract:
- Props interface (`variant`, `size`, `shape`, etc.)
- Known bugs / anti-patterns in JSDoc or comments

Build a map:
```
FluxButton     → $WRAPPERS_DIR/FluxButton/FluxButton.tsx   (props: variant, size, shape)
FluxBadge      → $WRAPPERS_DIR/FluxBadge/FluxBadge.tsx     (props: variant, size)
FluxCard       → $WRAPPERS_DIR/FluxCard/FluxCard.tsx
FluxDataTable  → $WRAPPERS_DIR/FluxDataTable/FluxDataTable.tsx  (props: columns, rows, sortable, onSortChange, onRowClick — use for tabular data, no extra styles)
FluxIcon       → $WRAPPERS_DIR/FluxIcon/FluxIcon.tsx        ⚠️ ALWAYS add v2 attribute
...
```

Also note **CSS-only** elements (not in barrel):
- Native checkboxes → `.flux-form-control-inline`
- Native radio → `.flux-form-control`
- Skeleton → `.flux-skeleton`

#### Step 3: Load Flux docs → build CSS class knowledge

Try sources **in order**, stopping at the first that succeeds:

**Source A — local `flux/references/` directory** (preferred):
```bash
find . -maxdepth 6 -path "*/flux/references" -type d 2>/dev/null | grep -v node_modules | head -1
```
If found → read ALL `*.md` files in that directory (helper-*.md, ui-*.md, form-*.md, FLUX_COMPONENTS_REFERENCE.md). **Ensure `ui-grid.md` and `form-inputs.md` are loaded** — they define when to use grid vs flex and form layout with `.flux-grid`. Extract every `.flux-*` class and component API documented there.

**Source B — `flux` skill** (fallback when local references not found):
If Source A returned nothing → **invoke the `flux` skill** to load the complete Flux library documentation into context. The `flux` skill is the authoritative reference for all CSS classes, component APIs, and design tokens.

**⛔ STOP condition**: If neither source A nor source B is available, stop and inform the user:
```
❌ BOOTSTRAP FAILED: Cannot load Flux docs.
Local references not found and the flux skill is unavailable.
Please provide the path to flux/references/ or ensure the flux skill is accessible.
```

**Step 3b — Scan Flux SCSS for complete class list** (run when Flux package source is available):

So that the skill knows every `.flux-*` class that exists (and doesn't rely only on hand-maintained references), scan the Flux library SCSS and merge the result into CSS knowledge.

1. **Find Flux SCSS root** (try in order):
   ```bash
   find . -maxdepth 8 -type d -name "ux-styles" 2>/dev/null | grep -v node_modules | grep flux | head -1
   ```
   Or check known locations: `pms-cloud/flux/src/ux-styles`, `flux/src/ux-styles`, or `node_modules/<flux-package>/src/ux-styles` (see project root or package.json for the Flux package name).

2. **Extract all `.flux-*` class names** from SCSS:
   ```bash
   FLUX_SCSS_DIR="<path from step 1>"
   grep -rohE '\.flux-[a-zA-Z0-9_-]+' "$FLUX_SCSS_DIR" --include='*.scss' 2>/dev/null | sed 's/^\.//' | sort -u
   ```
   This yields one class name per line (e.g. `flux-align-right`, `flux-flex`, `flux-pad-md`). Load this list into context.

3. **Merge with CSS knowledge**: Use this list when doing the Style audit (Task 5). For any `style={{ ... }}` property, if the scanned list contains a Flux class that is known to replace that property (from references/styling.md or the Style audit table), replace with the class. If the scanned list contains a class not yet in references (e.g. `flux-align-right`) but it clearly corresponds to a style property (e.g. `text-align: right`), prefer replacing with that class and ensure references/styling.md and the Style audit table include it so future runs are consistent.

4. **If no Flux SCSS path is found**, skip this step — continue with Source A/B class knowledge only.

**Minimum CSS knowledge required** (must be confirmed loaded from either source):

| Category | Classes |
|---|---|
| Layout / Flex | `.flux-flex`, `.flux-flex-col`, `.flux-flex-row`, `.flux-flex-item-*`; gap via `style={{ gap: 'var(--flux-spacing-*)' }}` (no class) |
| Grid | `.flux-grid`, `.flux-grid-item-*` (e.g. `.flux-grid-item-6`, `.flux-grid-item-xs-12`, `.flux-grid-item-md-6`) |
| Spacing | `.flux-pad-*`, `.flux-marg-*`, `.flux-pad-t-*`, `.flux-pad-r-*`, `.flux-pad-b-*`, `.flux-pad-l-*` |
| Typography | `.flux-text-*`, `.flux-text-body`, `.flux-text-small-bold` / `.flux-text-small-medium` / `.flux-text-small-weak`, `.flux-text-heading-sm`, `.flux-text-bold` (no single `.flux-text-small` or .flux-font-* in Flux) |
| Text alignment | `.flux-align-left`, `.flux-align-center`, `.flux-align-right` |
| Elevation | `.flux-elevation-*` |
| Borders | `.flux-border`, `.flux-border-*` |
| Buttons (CSS-only) | `.flux-btn`, `.flux-btn-*`, `.flux-btn-square`, `.flux-btn-round` |
| Icon colors | `.flux-icon-color-*` |
| Skeleton | `.flux-skeleton` |

#### Step 4: Detect path alias convention

```bash
grep -r "alias" vite.config.ts tsconfig.json tsconfig.*.json 2>/dev/null | grep "@" | head -5
```

- `@` alias found → `IMPORT_PREFIX=@/shared/components/wrappers`
- Not found → use relative paths (computed per output file location)

#### Step 5: Load skill reference files → compile rules table

Read ALL files in this skill's `references/` directory:

```
references/critical-rules.md
references/typescript.md
references/accessibility.md
references/component-patterns.md
references/styling.md
references/performance.md
references/error-handling.md
references/testing.md
references/flux-icons.md
references/flux-components.md
```

Also read `assets/component-quality-rules.md`.

Extract every **ALWAYS** / **NEVER** rule from all files and compile into a single rules table at:

```
.sdlc-cgen/ui/skill-rules/ui-flux-figma-generator/rules.md
```

Format:

```markdown
# UI Flux Figma Generator — Compiled Rules

| # | Source | Rule | Severity |
|---|--------|------|----------|
| 1 | flux-icons.md | ALWAYS add `v2` to every `<FluxIcon>` | CRITICAL |
| 2 | flux-icons.md | NEVER use `iconOnly` on FluxButton | CRITICAL |
| 3 | flux-components.md | ALWAYS use FluxCard for card containers | HIGH |
| ... | ... | ... | ... |
```

**STOP condition**: If `references/` directory is not found, skip this step — the skill's inline rules sections remain authoritative.

#### Step 6: Confirm bootstrap and output summary

```
✅ BOOTSTRAP COMPLETE

Wrapper map loaded (N wrappers):
  FluxButton, FluxBadge, FluxCard, FluxIcon, ...

CSS-only elements:
  Checkbox (.flux-form-control-inline), Radio (.flux-form-control), Skeleton (.flux-skeleton)

Flux docs source: [local flux/references/ / flux skill]
CSS knowledge confirmed: Layout, Spacing, Typography, Elevation, Borders, Buttons, Icons

Path convention: [relative imports / @-alias]

Rules compiled: N rules → .sdlc-cgen/ui/skill-rules/ui-flux-figma-generator/rules.md
```

**Next Step**: Proceed to Task 2 only after both wrapper map and Flux docs are confirmed loaded.

---

### Task 2 — FIGMA EXTRACT

**Purpose**: Extract the complete design — all variants, all states.

**CRITICAL**: If Figma MCP is unavailable or returns errors → **STOP IMMEDIATELY** and inform the user. Do not proceed.

**How to execute**:

**Step 1: Screenshot the target node**

```
get_screenshot(fileKey, nodeId)
```

**Step 2: Get design context**

```
get_design_context(fileKey, nodeId)
```

Parse the returned TypeScript types for **multi-value props**:
- `prop?: boolean` → 2 states
- `prop?: "A" | "B" | "C"` → 3+ states

**Fallback when context exceeds limit**: If `get_design_context` returns an error that the result exceeds the maximum allowed tokens (or "output has been saved to ..."), do **not** skip that node. Use **Option A** first; only if it fails, use Option B.

**Option A — Read saved file** (preferred when the result is saved to disk, often ~6k–100k tokens in one file):
1. If the MCP response includes a file path (e.g. `.../tool-results/mcp-figma-remote-mcp-get_design_context-<timestamp>.txt`), read that file (in chunks if needed, e.g. by line ranges) and use its contents as the design context.
2. If no path is given, search for the most recent saved result: under `~/.claude/projects/` find the project folder matching the current workspace, then under `*/tool-results/` find the latest `mcp-figma*get_design_context*.txt` (e.g. by `ls -t .../tool-results/mcp-figma*get_design_context*.txt 2>/dev/null | head -1`). Read that file and use it as the design context.
3. Proceed to mapping and implementation with this context.

**Option B — Split by children** (when Option A is not possible or file is missing):
1. Call `get_metadata(fileKey, nodeId)` for the same `nodeId`.
2. From the metadata response, parse the **direct child node IDs** (structure may be XML- or JSON-like with node id attributes).
3. For each child node ID, call `get_design_context(fileKey, childNodeId)`. If a child again exceeds the limit, repeat this fallback recursively for that child.
4. Use the combined design context from all child responses as the design for that variant/node. Proceed to mapping and implementation with this combined context.

Apply this fallback whenever you call `get_design_context` and get a token/context-limit error or a "saved to file" message (initial node or any variant).

**Step 3: Discover ALL variants** (mandatory when multi-value props exist)

1. Call `get_metadata` on the **parent node** (strip the last `:NNNNN` segment, or probe parent frame)
2. List all sibling variant nodes
3. Call `get_screenshot` for **every** variant node
4. Document what visually changes per variant (elements that appear/disappear/change)

**Step 4: Build variant inventory**

```
## Variants Found
| Variant | Node ID | Visual differences |
|---------|---------|-------------------|
| Default | 865:19992 | Active badge, Refill button |
| Active=No | 1730:51042 | Inactive badge, Request refill button |
| Open=Yes | 865:19991 | Expanded row content |

## Props driven by variants:
- active: boolean → badge type + button label
- open: boolean → expanded content visibility
```

**Step 5: Multi-field rows / grid proportions** — If the design has rows with multiple fields side-by-side (e.g. form in modal, two-column block, card header with columns), use `get_design_context` to understand **rough proportions** (equal columns vs one wider vs full width). Pick `.flux-grid-item-*` to match: equal → same item (e.g. 6+6); one wider → larger item (e.g. 4+8, 5+7); full width → 12. **Do not hardcode** a single layout — derive from the design. Document your choices in a short **Grid layout** table (per row or per section: field/column → rough proportion → chosen grid-item) so it can be shown in the mapping for user confirmation.

**Next Step**: Proceed to Task 3.

---

### Task 3 — MAP

**Purpose**: For each Figma element (across all variants), map to real available wrapper or CSS utility.

**How to execute**:

Use the bootstrap context from Task 1. For every UI element found in the Figma variants:

**Table vs layout**: If a section is **table-like** (header row + repeating data rows with aligned columns), use **Table choice** below (FluxDataTable or native `<table className="flux-table">`) — do **not** choose flex or grid for that section. Use **Layout choice (flex vs grid)** only for **non-table** layout (forms, card headers, list rows, two-column blocks).

**Layout choice (flex vs grid)** — decide before mapping row/column containers:
- **Use grid** (`.flux-grid` + `.flux-grid-item-*`) when: (1) form with multiple fields in multiple rows/columns (e.g. dialog with Field A / Field B / Field C in one row, more fields below); (2) card/panel header with multiple aligned columns (e.g. col1 | col2 | col3 | actions) that should align across items; (3) any block with content in 2+ rows and distinct columns (2D layout). Flux form-inputs: spacing between inputs is done with `.flux-grid`.
- **Use flex** when: (1) single row or single column (1D layout); (2) aligning/spacing within one row or column; (3) content scales by content, no strict column grid; (4) list row (e.g. list item: label + action).
- **When unsure** whether a layout should use flex or grid → **ask the user**: e.g. "This section has two columns of content. Use Flux grid (flux-grid + flux-grid-item-6) for aligned columns, or flex (flux-flex flux-flex-row) for a simple row? [grid / flex]"

**Table choice (wrapper vs native table)** — decide when the design has a table-like structure:
- **FluxDataTable** (wrapper): header + repeating data rows with aligned columns; use when wrapper is in wrappers and the table is a standard data grid (columns + rows props).
- **Native `<table className="flux-table">`**: when FluxDataTable is not in wrappers, or the table is highly custom (complex cell markup, custom render per cell), or a simple/static key-value table (few rows, no sort/select).
- **When unsure** whether to use the FluxDataTable wrapper or native table + `.flux-table` → **ask the user**: e.g. "This looks like a table. Use FluxDataTable wrapper (columns + rows) or native <table className=\"flux-table\">? [FluxDataTable / native table]"

| Figma Element | Check Bootstrap Context | Decision |
|---|---|---|
| Button | Is `FluxButton` in wrappers? | Use `<FluxButton>` |
| Icon | Is `FluxIcon` in wrappers? | Use `<FluxIcon icon="name" v2 />` |
| Badge | Is `FluxBadge` in wrappers? | Use `<FluxBadge>` |
| Checkbox | Is checkbox wrapper available? | Use `.flux-form-control-inline` pattern |
| Custom element | Nothing in wrappers matches | Flag as custom → ask user |
| Card/container | Is `FluxCard` in wrappers? | Use `<FluxCard>` |
| Table / header + data rows with aligned columns | Is `FluxDataTable` in wrappers? | Use `<FluxDataTable columns={...} rows={...} />` — no custom column layout or extra styles; wrapper provides table styling |

**For icons**: For each icon identified in Figma, apply the full **Icon Rules** (see section below). Run the verification workflow before mapping.

**Anti-pattern guards** (apply from bootstrap context or MEMORY.md):
- `FluxButton`: NEVER use `iconOnly` prop (suppresses children). Use `shape="square"` or `shape="round"` + icon as children.
- `FluxButton`: NEVER use `leadingIcon`/`trailingIcon` props (renders icon without `v2`). Pass `<FluxIcon>` as children manually.
- `FluxIcon`: ALWAYS add `v2` attribute.

**Output**: Mapping table

```
## Element → Flux Mapping

| Element | Variant(s) | Flux component/class | Notes |
|---------|-----------|---------------------|-------|
| Primary button | All | <FluxButton variant="primary"> | |
| Status badge | Active=Yes | <FluxBadge variant="warning"> | |
| Status badge | Active=No | <FluxBadge variant="neutral"> | |
| Edit icon | All | <FluxIcon icon="edit" v2 /> | |
| Row container (single row, no column alignment) | All | .flux-flex.flux-flex-row + style gap with var(--flux-spacing-*) | One row; gap: no Flux class. |
| Form: multiple rows of label+input (e.g. 2 cols, 3 rows) | All | .flux-grid + .flux-grid-item-* (e.g. .flux-grid-item-6, .flux-grid-item-12) | Form sections; match Flux form-inputs.md. |
| Card/panel header with multiple aligned columns (e.g. drug \| prescriber \| status \| actions) | All | .flux-grid + .flux-grid-item-* | Columns align across cards. |
| Two-column layout (e.g. left/right sections, detail columns) | All | .flux-grid + .flux-grid-item-6 (or .flux-grid-item-* by breakpoint) | 2D layout with aligned columns. |
| List row (e.g. allergy entry, condition row): label + action | All | .flux-flex + .flux-flex-item-1 for content | Single row; no grid alignment needed. |
| Table / header + data rows | All | <FluxDataTable columns rows /> | When in wrappers; no extra layout styles |
| [Custom element] | All | ⚠️ No Flux equivalent | Needs approval |
```

**CRITICAL — Output for user confirmation**: Before Task 4, you MUST present to the user and wait for explicit confirmation:

1. **Decisions summary** — a short block listing:
   - **Layout**: For each layout-relevant section (forms, card headers, two-column areas, rows), state the choice: "Section X → grid" or "Section Y → flex". If you asked the user (flex vs grid), repeat their answer here.
   - **Grid layout** (when the design has grid — forms in modals, two-column, card headers with columns): Show the chosen proportions so the user can confirm. List each row or section and the chosen `.flux-grid-item-*` per field/column (e.g. "Row 1: Field A → grid-item-4 (narrower), Field B → grid-item-8 (wider)" or "Two columns: left → grid-item-6, right → grid-item-6 (equal)"). No hardcoded values — choices must reflect rough proportions from the design.
   - **Table** (if the design has a table): "Table → FluxDataTable wrapper" or "Table → native &lt;table className=\"flux-table\"&gt;". If you asked the user (wrapper vs native), repeat their answer here.
   - **Key wrappers**: Which Flux wrappers will be used (e.g. FluxCard, FluxButton, FluxDataTable or native table, etc.).

2. **Full mapping table** — the Element → Flux Mapping table (as in the example above), filled for this design. When the design has grid layout, include rows that show each field/column and its chosen grid-item (so grid choices are visible for confirmation).

3. **Ask**: "Confirm this mapping? Reply to proceed to implementation (Task 4) or request changes."

Do NOT proceed to Task 4 until the user confirms.

**Next Step**: Proceed to Task 4 only after user confirms mapping.

---

### Task 4 — IMPLEMENT

**Purpose**: Generate all component files using the confirmed mapping.

**CRITICAL RULES (non-negotiable)**:
- ✅ **FluxIcon**: ALWAYS `v2` attribute — `<FluxIcon icon="name" v2 />` (see Icon Rules section)
- ✅ **Icon-only buttons**: `shape="square"` or `shape="round"` + icon as `children`. NEVER `iconOnly` prop.
- ✅ **Layout / spacing / typography**: Use Flux CSS classes. No `style={{display, flex, gap, padding, margin, fontSize, fontWeight}}` when a Flux class exists.
- ✅ **Import path**: Use relative paths if no `@` alias detected. Use `@/` only if alias confirmed in Step 5 of Task 1.
- ✅ **All variants**: Props interface must cover every variant state discovered in Task 2.
- ✅ **Data via props only**: All content the component displays (lists, table rows, section titles, field labels/values, any text that can vary) MUST be passed in via props. The component must be reusable: callers pass data in, component renders it. No hardcoded content constants or mock data inside the component file.
- ✅ **Mock data only in stories**: Realistic mock data for demos belongs only in `[ComponentName].stories.tsx`, passed to the component via `args`. The component file (`.tsx`) must not define or import mock/demo data.
- ✅ **JSDoc**: Add JSDoc to every exported symbol.
- ❌ No hardcoded colors, spacing values, or font sizes.
- ❌ No hardcoded content or mock data inside the component — only in stories (args).
- ❌ No new npm dependencies.
- ❌ No `@` alias if not present in project config.

**How to execute**:

**Step 1: Determine target directory**

Check for `FOLDER.md` in the project. If present, follow its conventions. Default:
```
src/components/[component-name]/
  ├── [ComponentName].tsx
  ├── [ComponentName].types.ts
  └── index.ts
```

**Step 2: Create types file** `[ComponentName].types.ts`

```typescript
/**
 * Props for [ComponentName].
 * Variants derived from Figma: [list variant names]
 */
export interface [ComponentName]Props {
  // one prop per variant axis discovered in Task 2
}
```

**Step 3: Create component** `[ComponentName].tsx`

Use wrappers from confirmed mapping. Use Flux CSS classes for all layout/spacing/typography.

```typescript
import { FluxButton, FluxBadge, FluxIcon } from '[relative path to wrappers]';
import type { [ComponentName]Props } from './[ComponentName].types';

/**
 * [ComponentName]
 * @description [Brief description from Figma design]
 */
export const [ComponentName] = ({ prop1, prop2 }: [ComponentName]Props) => {
  return (
    <div className="flux-flex flux-flex-col flux-pad-md" style={{ gap: 'var(--flux-spacing-sm)' }}>
      {/* ... Flux components and CSS classes ... */}
    </div>
  );
};
```

**Step 4: Create barrel** `index.ts`

```typescript
export { [ComponentName] } from './[ComponentName]';
export type { [ComponentName]Props } from './[ComponentName].types';
```

**Step 5: Create Storybook stories** (if `@storybook/*` in `package.json`)

```bash
grep -q "@storybook" package.json && echo "FOUND" || echo "NOT_FOUND"
```

If FOUND, create `[ComponentName].stories.tsx` with one story per Figma variant. Define **mock/demo data as constants in the story file** (e.g. `const mockSections = [...];`) and pass them to the component via **`args`** so the component is always used with the same API as in real usage: `<ComponentName {...args} />` with data coming from the parent. Never put mock data inside the component file. **Mock strategy**: always **basic mock only** — static data in stories, no MSW, no API/services. The generated component is presentational; callers (or the feature) decide whether to use real API or MSW later.

**Next Step**: Proceed to Task 5 immediately after writing files.

---

### Task 5 — REFACTOR

**Purpose**: Maximize Flux reuse across all generated files — apply the compiled rules table to replace custom elements with wrappers, replace replaceable `style={}` with Flux classes and design tokens (no inline style for layout/spacing/typography/colors; classes and tokens only), and fix icon usage. All rules come from the **compiled rules table** produced in Task 1.

**How to execute**: Delegate to a subagent. Invoke `mcp_task` with:
- **subagent_type**: `generalPurpose`
- **description**: `Refactor generated Flux components (Task 5)`
- **prompt**: Build from the template below. Pass the **rules table path** (the file written in Task 1, e.g. `.sdlc-cgen/ui/skill-rules/ui-flux-figma-generator/rules.md`) and the **list of component file paths** you generated in Task 4.

```
Task 5 — REFACTOR (UI Flux Figma Generator).

INPUTS:
- Rules table: <RULES_TABLE_PATH>   (single source of rules; use only this)
- Component files: <COMPONENT_FILES> (paths to the .tsx files from Task 4)

TASK:
1. Read the rules table. Apply every applicable rule to the listed component files (Flux component swaps, style→class/token replacements, icon/button rules). Enforce: no inline style for layout, spacing, typography, or colors — use Flux CSS classes and design tokens only; style={} only when no Flux class exists, then use var(--flux-*) tokens (target ≤3 per file, each justified).
2. Do not change component props/API or structure; only styles, class names, and wrapper swaps per the rules.
3. Output a short refactor report: replacements made, remaining style={} per file (target ≤3), remaining custom elements with justification.
4. Return the refactored file contents (or concrete edits) for the parent to apply.

Use only the rules table; no other hardcoded paths or file names.
```

After the subagent returns, apply the edits to the files and proceed to Task 6.

#### Step 1: Flux component reuse pass (references/flux-components.md decision tree)

For every custom element in the generated files, apply the decision tree:

```
For each UI element in generated .tsx files:
  └─ Is there a wrapper in wrappers/index.ts?
       YES → Replace custom element with the wrapper.
       NO  → Is there a .flux-* CSS-only pattern?
               YES → Apply the CSS pattern.
               NO  → Document why no Flux equivalent exists.
```

Check specifically:
- Any `<div>` with `box-shadow` or `border-radius` → replace with `<FluxCard>`
- Any custom styled `<span>` for status → replace with `<FluxBadge>`
- Any native `<button>` → replace with `<FluxButton>` (unless CSS-only fallback intentional)
- Any raw `<svg>` or `<img>` for icons → replace with `<FluxIcon icon="..." v2 />`
- Any custom hover overlay → replace with `<FluxTooltip>`
- Any custom alert box → replace with `<FluxNotice>`
- Any list of divs mimicking a table (header row + repeating rows with aligned columns) → replace with `<FluxDataTable columns={...} rows={...} />`; do not add extra layout styles — use wrapper props only

#### Step 2: Style audit pass (references/styling.md rules)

**Rule: no inline style for layout, spacing, typography, or colors — use Flux CSS classes and design tokens only.** Replace every `style={}` that has a Flux class equivalent; keep `style={}` only when no class exists (e.g. truncation, dynamic width), then use `var(--flux-*)` tokens. Target ≤3 per file, each justified in a comment.

Scan every `.tsx` file for `style={{...}}` or `style={...}`. For each found:

| CSS Property | Flux Class Equivalent? | Action |
|---|---|---|
| `display: flex` | `.flux-flex` | ✅ Replace |
| `flexDirection: column` | `.flux-flex-col` | ✅ Replace |
| `gap: var(--flux-spacing-sm)` | Keep `style={{ gap: 'var(--flux-spacing-*)' }}` | No Flux class; comment optional. |
| `padding: ...` | `.flux-pad-*` | ✅ Replace if token-aligned |
| `margin: ...` | `.flux-marg-*` | ✅ Replace if token-aligned |
| `fontSize: ...` | `.flux-text-*` | ✅ Replace if matches token |
| `fontWeight: ...` | `.flux-text-bold` or `.flux-text-*` (e.g. body-bold) | ✅ Replace if matches; no .flux-font-* in Flux |
| `textAlign: 'left'|'center'|'right'` | `.flux-align-left` / `.flux-align-center` / `.flux-align-right` | ✅ Replace |
| `color: var(--flux-color-*)` | `.flux-text-*` / `.flux-icon-color-*` | ✅ Replace if class exists |
| `overflow: hidden; textOverflow: ellipsis; whiteSpace: nowrap` | None | ❌ Keep (truncation) |
| `minWidth: 120px` | None | ❌ Keep (fixed layout) |
| `width: 2px` | None | ❌ Keep (exact px, no token) |

For each ✅: edit the file — move the property from `style={}` to `className`. Append to existing `className` if present.

**Target**: ≤3 `style={}` remaining per file. If more, re-examine each one — only keep if genuinely no Flux equivalent.

#### Step 3: Icon audit pass (references/flux-icons.md rules)

Re-read every `<FluxIcon>` and every `<FluxButton>` in the generated files:

- [ ] Every `<FluxIcon>` has `v2` attribute
- [ ] No `iconOnly` prop on any `<FluxButton>`
- [ ] No `leadingIcon` / `trailingIcon` props on any `<FluxButton>`
- [ ] Icon-only buttons use `shape="square"` or `shape="round"` with icon as children
- [ ] Icon colors use `.flux-icon-color-*` classes, not `style={{ color }}`
- [ ] Spinning icons use `spin` prop, not CSS animation

#### Step 4: Output refactor report

```
## Refactor Results

Flux component replacements (N):
  - [ComponentName].tsx:14  <div style={{boxShadow:...}}> → <FluxCard>
  - [ComponentName].tsx:22  <span className="badge-custom"> → <FluxBadge variant="warning">

Style replacements (M):
  - [ComponentName].tsx:34  display:flex → className="flux-flex"
  - [ComponentName].tsx:35  gap:8px → style={{ gap: 'var(--flux-spacing-sm)' }}

Icon fixes (K):
  - [ComponentName].tsx:45  Added v2 to <FluxIcon icon="edit">

Remaining style={} count: P  (target: ≤3)
Remaining custom elements: Q  (all must be justified)
```

**Next Step**: Proceed to Task 6.

---

### Task 6 — RULES VALIDATION

**Purpose**: Validate all generated files against the compiled rules table using the `common-task-validator` skill.

**How to execute**:

**Step 1**: Confirm the rules table exists at `.sdlc-cgen/ui/skill-rules/ui-flux-figma-generator/rules.md` (compiled in Task 1 Step 5). If not present, skip to Task 7.

**Step 2**: Spawn `common-task-validator` sub-agent:

```
Use Task tool with subagent_type="general-purpose"

Using common-task-validator skill. Validate generated component files.

Rules table: .sdlc-cgen/ui/skill-rules/ui-flux-figma-generator/rules.md

Files to validate:
  [list all generated .tsx and .types.ts files with absolute paths]

Also validate against assets/component-quality-rules.md rules 1–30.
```

**Step 3**: Process validation results

- ✅ Zero issues → proceed to Task 7
- ❌ Issues found → fix each issue in the generated files → re-run Task 6 (do NOT skip to Task 7 until all CRITICAL/HIGH issues are resolved)

For each issue:
- **CRITICAL**: Fix immediately (iconOnly, missing v2, hardcoded colors)
- **HIGH**: Fix before proceeding (missing JSDoc, wrong import path, custom element replacing Flux wrapper)
- **MEDIUM**: Fix if straightforward; document if accepted
- **LOW**: Note in final output; fix if trivial

---

### Task 7 — VALIDATE

**Purpose**: Browser rendering validation — verify all variants render correctly and match Figma.

Read `assets/component-quality-rules.md` rules 19–30 before spawning the sub-agent. Any rule that can be checked statically (19–22, 27) must be verified by reading the generated files before the browser test runs.

**How to execute**:

**Step 1**: Use a route or URL **if the user provided one in the prompt**. Otherwise use Storybook to validate (run Storybook and open the component story).

**Step 2**: Spawn `ui-browser-validator` sub-agent:

```
Use Task tool with subagent_type="general-purpose"

Using ui-browser-validator skill. Validate the implemented component.

**Project root**: [ABSOLUTE_PATH]
**Routes**: [only if user specified a route/URL in the prompt; otherwise use Storybook and the component story URL]
**Figma design**: [FIGMA_URL]
**Figma variants to cover**:
  [list each variant and expected story/state]

**Requirements**:
- All variants render without errors
- Visual appearance matches Figma for each variant
- All FluxIcons have v2 attribute (check console for warnings)
- No console errors
- Interactive elements respond correctly
```

**Step 3**: Process results

- ✅ Zero issues → output final summary
- ❌ Issues found → fix → re-run Task 7

---

## Final Output

```
✅ Component generated successfully

Location: src/components/[component-name]/

Files:
  [ComponentName].tsx
  [ComponentName].types.ts
  [ComponentName].stories.tsx  (if Storybook present)
  index.ts

Flux docs source: [local flux/references/ / flux skill]
Rules compiled: N rules → .sdlc-cgen/ui/skill-rules/ui-flux-figma-generator/rules.md

Wrappers used:
  FluxButton, FluxBadge, FluxIcon, ...

Refactor: N Flux replacements, M style={} replaced → P remaining (all justified)
Rules validation: PASSED (common-task-validator)
Browser validation: PASSED
```

---

## Icon Rules

This section is the single source of truth for all icon usage. Apply in Tasks 3 and 4.

### 1. Always use `v2`

```tsx
// ✅ CORRECT
<FluxIcon icon="close" v2 />

// ❌ WRONG — uses old MDI font, renders wrong icon
<FluxIcon icon="close" />
```

`v2` switches the icon font to **Google Material Symbols** (v2). Without it the old MDI set is used, which has different icon names and visual style.

### 2. Icon name verification workflow

For every icon found in the Figma design:

1. Extract the icon name as shown in Figma (e.g. `close`, `edit`, `more_vert`)
2. Verify it exists in Material Icons v2:
   ```
   WebFetch: https://fonts.google.com/icons?icon.query=[name]
   ```
3. **Found** → use `<FluxIcon icon="[name]" v2 />`
4. **Not found** → try common name variants (e.g. `delete` → `delete_outline`, `arrow_back` → `chevron_left`)
5. **Still not found** → report to user, ask for SVG or alternative

### 3. Common icon names (Material Icons v2)

| Action | Icon name | Action | Icon name |
|---|---|---|---|
| Add / Create | `add` | Edit / Modify | `edit` |
| Delete / Remove | `delete` | Close / Dismiss | `close` |
| Search | `search` | Menu / Hamburger | `menu` |
| Check / Done | `check` | Info | `info` |
| Warning | `warning` | Error | `error` |
| More options (kebab) | `more_vert` | More options (horiz) | `more_horiz` |
| Arrow back | `arrow_back` | Arrow forward | `arrow_forward` |
| Expand | `expand_more` | Collapse | `expand_less` |
| Chevron right | `chevron_right` | Chevron left | `chevron_left` |
| Settings / Gear | `settings` | Filter | `filter_list` |
| Download | `download` | Upload | `upload` |
| Refresh / Sync | `sync` | Calendar | `calendar_today` |
| Person / User | `person` | Group / Team | `group` |
| Notification | `notifications` | Star / Favourite | `star` |
| Visibility | `visibility` | Hide | `visibility_off` |
| Sort | `swap_vert` | Copy | `content_copy` |

Full list: https://fonts.google.com/icons

### 4. FluxIcon props

| Prop | Values | Notes |
|---|---|---|
| `icon` | string | Material Icons v2 name (lowercase, underscores) |
| `v2` | boolean | **ALWAYS include** — selects Google Material font |
| `size` | `"scale"` \| `"small"` \| `"large"` | `scale` = matches surrounding text size |
| `spin` | boolean | Spinning animation (use for loading states) |
| `iconFamily` | `"outlined"` \| `"round"` \| `"sharp"` \| `"two-tone"` \| `"filled"` | v2 only; default is filled |

### 5. Icon color classes

Apply to the `FluxIcon` element via `className`:

```tsx
<FluxIcon icon="warning" v2 className="flux-icon-color-warning" />
```

| Class | Use case |
|---|---|
| `.flux-icon-color-brand` | Primary brand actions |
| `.flux-icon-color-body` | Default body text color |
| `.flux-icon-color-weak` | Muted / secondary icons |
| `.flux-icon-color-success` | Success / confirm states |
| `.flux-icon-color-warning` | Warning states |
| `.flux-icon-color-error` | Error / destructive states |
| `.flux-icon-color-informational` | Info / help states |

### 6. Icon-only buttons — CRITICAL PATTERN

```tsx
// ✅ CORRECT — icon visible, shape="square" or shape="round"
<FluxButton variant="tertiary" shape="square" size="sm" onClick={fn} aria-label="More options">
  <FluxIcon icon="more_vert" v2 size="scale" />
</FluxButton>

// ❌ WRONG — iconOnly suppresses ALL children → button renders empty
<FluxButton shape="square" iconOnly onClick={fn}>
  <FluxIcon icon="more_vert" v2 size="scale" />
</FluxButton>

// ❌ WRONG — leadingIcon renders without v2 → wrong icon font
<FluxButton leadingIcon="add">Add item</FluxButton>

// ✅ CORRECT — pass icon as children manually
<FluxButton variant="primary" onClick={fn}>
  <FluxIcon icon="add" v2 size="scale" /> Add item
</FluxButton>
```

**Rule**: Never use `iconOnly`, `leadingIcon`, or `trailingIcon` props on `FluxButton`. Always pass `<FluxIcon>` as children.

### 7. Icon audit checklist

Before Task 6 (validate), verify every icon in the generated files:

- [ ] Every `<FluxIcon>` has `v2` attribute
- [ ] Icon names verified against Material Icons v2 (not guessed from Figma layer names)
- [ ] Icon-only buttons use `shape="square"` / `shape="round"`, not `iconOnly`
- [ ] No `leadingIcon` / `trailingIcon` props used anywhere
- [ ] Icon colors use `.flux-icon-color-*` classes, not inline `style={{ color }}`
- [ ] Spinning/loading icons use `spin` prop, not CSS animation

---

## Critical Rules Summary

### Icons

| Rule | Detail |
|---|---|
| `v2` always | ALWAYS `<FluxIcon icon="name" v2 />` — without it MDI font is used (wrong icons) |
| Verify name | WebFetch `https://fonts.google.com/icons?icon.query=[name]` before using any icon name |
| No `iconOnly` | NEVER on `FluxButton` — suppresses ALL children including `<FluxIcon>` |
| No `leadingIcon`/`trailingIcon` | Renders icon without `v2` → wrong font. Pass `<FluxIcon v2>` as children manually |
| Icon-only buttons | `shape="square"` or `shape="round"` + `<FluxIcon>` as children |
| Icon colors | Use `.flux-icon-color-*` classes, not inline `style={{ color }}` |
| Spin | Use `spin` prop for loading icons, not CSS animation |

### Layout & Styles

| Rule | Detail |
|---|---|
| **No inline style** | No `style={}` for layout, spacing, typography, or colors — use Flux CSS classes and design tokens only; `style={}` only when no Flux class exists, then use `var(--flux-*)` tokens (see references/styling.md) |
| No inline style for layout | Use `.flux-flex`, `.flux-pad-*`, `.flux-marg-*` etc.; gap via `style={{ gap: 'var(--flux-spacing-*)' }}` (no class). |
| No hardcoded colors | Use `var(--flux-color-*)` tokens or `.flux-text-*` / `.flux-icon-color-*` classes |
| No hardcoded spacing | Use Flux spacing classes; raw px only when no token equivalent exists |
| Style audit target | ≤3 `style={}` remaining per file after Task 5 audit |

### General

| Rule | Detail |
|---|---|
| No `@` alias | Use relative imports unless `vite.config.ts` confirms alias |
| All variants covered | Props interface must map every Figma variant axis |
| No new dependencies | Never add npm packages |
| JSDoc | Every exported symbol gets JSDoc |

---

## Example Invocation

```
@ui-flux-figma-generator

Create a PatientRow component from Figma:
https://www.figma.com/design/ABC?node-id=865-19992

Frontend: /path/to/outcomes-pms-frontend
```

The skill self-bootstraps from project wrappers and flux/references/ or flux skill.
