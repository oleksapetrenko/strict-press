# UI React i18n Developer — Rules (i18next Translation Style Guide)

Projects may customize this reference. Follow project conventions when they differ.

## 0. Purpose

This guideline defines mandatory rules for:
- JSON translation structure for i18next
- naming namespaces and keys in snake_case
- preventing duplicate keys and uncontrolled reuse
- Frontend <-> Backend interaction where Backend returns only i18n_key (and params), and localization happens on the frontend

## 1. Scope

Applies to:
- all translation JSON files under `public/locales/<lang>/` (or project-specific path)
- all frontend calls to `t(...)`
- all API responses that provide messages/labels/options intended for UI

## 2. Core principles

### 2.1. A key is a stable meaning identifier, not text

Keys MUST NOT be derived from the literal string. A key represents a meaning within a context.

### 2.2. Backend returns only i18n_key, not localized strings

Backend MUST NOT return localized UI strings.
Backend returns:
- `i18n_key` — translation key (see 2.2.1 for key vs full path)
- `params` — (optional) interpolation params
- `value`/`id` — data payload for lists/options (not localized)

Frontend is responsible for `t(i18n_key, params)`.

### 2.2.1. Backend returns only the leaf key; path/namespace on UI

**Rule:** Backend returns only the **leaf (terminal) key** (e.g. `select_power`, `card`, `email_taken`). The full path (e.g. `catalog.goods.item_page.select_power`) is built on the frontend.

- Backend: `{ "i18n_key": "select_power" }` — only the leaf
- Full key in JSON: `catalog.goods.item_page.select_power`
- UI: `t('catalog.goods.item_page.' + response.i18n_key)` — frontend adds the path from feature context

**Implication for domain promotion:** When moving a key from `item_page` to `goods` (e.g. `select_power`), the backend does not change — it still sends `select_power`. Only the frontend path changes: from `catalog.goods.item_page.select_power` to `catalog.goods.select_power`. The backend is unaware of namespace/path structure.

### 2.3. One meaning — one canonical key

If the same meaning is used in 2+ places, it must live as a canonical key in the correct namespace (see section 6), not be duplicated.

## 3. Namespaces

### 3.1. Naming rules (mandatory)

Namespaces MUST be:
- lowercase
- snake_case
- stable (renaming = breaking change)

Allowed examples (not exhaustive — any `feature_<name>` or `domain_<name>` is valid):
- `common`, `app`, `api`, `validation`
- `feature_auth`, `feature_cart`, `feature_patient_details`, etc.
- `domain_user`, `domain_orders`, `domain_billing`, `domain_catalog`, etc.

Disallowed:
- `Common`, `Shared`, `GeneralStuff`
- `featureAuth` (camelCase)
- `feature-auth` (kebab-case)
- `translations` (too generic)

### 3.2. Recommended taxonomy

- `feature_<feature_name>` — default for new feature keys
- `domain_<domain_name>` — domain keys shared across 2+ features
- `common` — strictly limited base actions/statuses/units (see 6.1)
- `api` — messages/errors/system messages returned by API as keys
- `validation` — validation messages (if needed)

Note: for select/options labels, prefer `domain_*` (see section 5).

## 4. Keys

### 4.1. Key naming rules (mandatory)

Key segments MUST be:
- lowercase
- snake_case
- no spaces
- no camelCase/kebab-case
- sufficiently contextual

Good:
- `empty_state_title`
- `item_remove_confirm_title`
- `email_taken`
- `payment_method_card`

Bad:
- `EmptyStateTitle`
- `empty-state-title`
- `title` (no context)
- `message_1`

### 4.2. Nested JSON vs flat keys

Both approaches are allowed. Choose one project-wide and do not mix.

Option 1 (recommended): nested objects
```json
{
  "sex_select": {
    "01": "Man",
    "02": "Woman"
  }
}
```
Usage: `t('domain_user.sex_select.01')`

Option 2: flat keys
```json
{
  "cart_empty_state_title": "Empty cart",
  "cart_empty_state_description": "Your cart is empty"
}
```

## 5. Backend -> Frontend: key return contracts

Per section 2.2.1: backend returns only the leaf key; UI adds the path/namespace.

### 5.1. Errors / Notifications (events)

Contract (backend sends leaf key only):
```json
{
  "error": {
    "i18n_key": "email_taken",
    "params": { "email": "a@b.com" }
  }
}
```

Frontend (UI adds path from context, e.g. `api.user`):
```ts
t(`api.user.${error.i18n_key}`, error.params);
```

Requirements:
- `i18n_key` MUST exist in dictionaries (full key = path + leaf)
- `params` (if present) MUST match placeholders in the string

If the project uses flat keys (no path), backend sends e.g. `api_user_email_taken` and UI uses it as-is.

### 5.2. Select options / Enum labels (reference labels)

Backend returns an array of options where `value` is the technical value, and `i18n_key` is the leaf key for the label.

Contract (backend sends leaf key only):
```json
{
  "options": [
    { "value": "card", "i18n_key": "card" },
    { "value": "cash", "i18n_key": "cash" }
  ]
}
```

Frontend (UI adds path from context, e.g. `domain_billing.payment_method`):
```ts
t(`domain_billing.payment_method.${opt.i18n_key}`);
```

Requirements:
- option labels MUST live in `domain_*` (or another explicitly defined shared space), not in `feature_*`
- `value` MUST be stable (used in logic/DB), `i18n_key` is the leaf key for UI

### 5.3. Dynamic DB reference data (keys only)

Backend returns DB data where each record contains a stable `i18n_key` (leaf key only).

Contract (backend sends leaf key only):
```json
{
  "categories": [
    { "id": 10, "i18n_key": "power_tools" },
    { "id": 11, "i18n_key": "hand_tools" }
  ]
}
```

Frontend (UI adds path from context, e.g. `domain_catalog.category`):
```ts
t(`domain_catalog.category.${cat.i18n_key}`);
```

Requirements:
- the key field name MUST always be `i18n_key`
- `i18n_key` MUST be stable and MUST NOT change when an admin edits the entity
- Backend MUST NOT generate keys from display-name
- Backend MUST NOT return localized name/label/title strings

### 5.4. Field naming — only `i18n_key`, no invented names

**Rule:** When the backend returns an object whose field holds the leaf key, that field MUST be named `i18n_key`. Do NOT invent custom names.

- ✅ `{ i18n_key: "paid" }` — correct
- ✅ `{ value: "card", i18n_key: "card" }` — correct
- ❌ `statusI18nKey`, `fillTypeI18nKey`, `exceptionI18nKey` — forbidden; these names are invented and violate the contract

**Alternative — scalar fields:** When a record has semantic fields (e.g. `status`, `fillType`) where the **value** is the leaf key, use the field as-is. Backend: `status: "paid"`, `fillType: "refill"`. Frontend: `t(\`domain_rx:fill_status.${fill.status}\`)`. No renaming, no nested `i18n_key`.

## 6. Reuse policy and preventing duplicates

### 6.1. `common` is strictly limited

`common` MAY be used only for:
- `actions.*` — save, cancel, close, edit, delete, add, remove, back, next, confirm
- `status.*` — active, inactive, enabled, disabled, pending, failed, success (generic, non-domain)
- `units.*` (if needed)
- `time.*` (if needed)

Any expansion of `common` requires an explicit team decision (PR review/ADR).

### 6.2. Domain reusable keys live in `domain_*` only

If a label/term is reused across 2+ features and belongs to a domain:
- `domain_orders.order_status.*`
- `domain_billing.payment_method.*`
- `domain_user.role.*`

### 6.3. Feature keys live in `feature_*` only

Anything specific to a screen/flow stays in `feature_*`, even if the text looks similar elsewhere.

### 6.4. Domain promotion (mandatory check when adding keys)

When adding new keys to a `feature_*` namespace, check ALL existing `feature_*` namespaces for keys with the **same meaning**.

If a match is found (same meaning already exists in another `feature_*`):
1. Create the key in `domain_<name>` — choose the appropriate domain based on the shared concept
2. Update **all** usages — both the original feature and the new one MUST use the `domain_*` key
3. Remove the old key from the `feature_*` locale files (backend sends leaf only — no backend change)
4. All locale files for all supported languages MUST have the new `domain_*` key added
5. The user MUST be notified about the promotion in the output table (Action = `PROMOTE → domain_<name>`)

**Rule:** When the same text appears in 2+ features, move it to domain level. All UI `t(...)` calls must use the new path. Per 2.2.1: backend sends only the leaf key — it does not change when we promote. Only the path the frontend prepends changes (e.g. from `catalog.goods.item_page.select_power` to `catalog.goods.select_power`).

**Do NOT create `domain_*` preemptively.** A key starts in `feature_*` and a domain key is created only when a second feature actually needs the same meaning.

### 6.5. Scope classification (applying to existing code)

When localizing existing files, classify the scope first to determine namespace strategy:

| Scope | How to detect | Namespace strategy |
|-------|---------------|--------------------|
| **Single component** | 1 file, belongs to 1 feature directory | Feature-specific → `feature_<name>`. Generic → `common` per 6.1. |
| **Multiple components, same feature** | Multiple files, all in same feature directory | Same `feature_<name>` for feature-specific. Generic → `common`. |
| **Multiple features** | Files from different feature directories | Each feature gets its own `feature_<name>`. Strings shared across 2+ → `domain_<name>`. Generic → `common`. |
| **Page importing multiple features** | Page file imports from multiple feature dirs | Trace each string to its owning feature. Page-level strings → `feature_<page>`. Component strings → their `feature_<name>`. |
| **Demo/showcase page** | Page combining unrelated UI domains for display | Section titles → `feature_<name>`. Real domain concepts (labels, headers, notifications) → `domain_<name>` or `common`. |

**Categorization order** when assigning keys (check in this order):

1. **REUSE** — Existing key has same meaning? Use it.
2. **ADD → `common`** — Fits 6.1 (actions, status, units, time only)? If generic but outside these groups, ask before adding.
3. **ADD → `domain_<name>`** — Shared across 2+ features? Option labels MUST live in `domain_*` (see 5.2).
4. **ADD → `feature_<name>`** — Specific to one feature/page?
5. **ADD → `api`** — API-sourced error/message.
6. **ADD → `validation`** — Validation message.

If unsure, ask with a short table (candidate existing key vs proposed new key).

### 6.6. Pre-implementation output table

Before adding keys and changing code, output a table for user review. Required columns:

| # | String | Action | Key | Namespace / file | Locale(s) | Replace in (file : line) |
|---|--------|--------|-----|------------------|-----------|--------------------------|
| 1 | Save | REUSE | actions.save | common.json | — | ComponentA.tsx : 12 (button) |
| 2 | Pending | ADD → common | status.pending | common.json | en, es | ComponentA.tsx : 20 (badge) |
| 3 | Empty cart | ADD → feature | empty_state_title | feature_cart.json | en, es | Cart.tsx : 45 (heading) |

**Action** values: `REUSE`, `ADD → common`, `ADD → domain_<name>`, `ADD → feature_<name>`, `ADD → api`, `ADD → validation`.

## 7. Interpolation and plural

### 7.1. Interpolation

Use standard placeholders: `{{count}}`, `{{name}}`, `{{email}}`, etc.

Backend returns `params`; frontend passes them to `t(...)`.

Recommendations:
- param names: lowercase or snake_case (choose one project-wide)
- params contains only serializable values (string/number/bool)
- if a param is required, enforce via tests/CI (section 9)

### 7.2. Plural

Plural selects the correct word form based on `count`.

For English and Spanish, two forms: `one` and `other`.

Translation file (`public/locales/en/common.json`):
```json
{
  "items_count_one": "{{count}} item",
  "items_count_other": "{{count}} items"
}
```

Translation file (`public/locales/es/common.json`):
```json
{
  "items_count_one": "{{count}} articulo",
  "items_count_other": "{{count}} articulos"
}
```

Usage:
```ts
t("common.items_count", { count: 1 }); // -> "1 item"
t("common.items_count", { count: 2 }); // -> "2 items"
```

Important: plural works only when `count` is provided.

## 8. File structure

One namespace = one file:
- `public/locales/en/common.json`
- `public/locales/en/api.json`
- `public/locales/en/domain_orders.json`
- `public/locales/en/feature_cart.json`

Same layout for all supported languages.

## 9. Quality gates (CI) — mandatory

CI MUST verify:
- namespaces are snake_case and files exist
- key segments are snake_case
- no duplicate keys within a namespace
- recommended: every `i18n_key` returned by backend APIs exists in dictionaries, and every key used by frontend `t(...)` exists in dictionaries

### 9.1. Technical implementation (recommended)

Run a small set of scripts in CI:
- **Validate dictionaries:** parse all JSON files and validate key segments against snake_case
- **Build a keyset manifest** (source-of-truth, typically `en`): flatten `public/locales/en/*.json` into `namespace.path.to.key` and save as `scripts/i18n-keyset.json`
- **Scan frontend usage:** extract string-literal keys from `t("...")` and `<Trans i18nKey="...">` and ensure they exist in the keyset
- **Validate backend-returned keys** (contract tests): in backend integration tests, extract all `i18n_key` fields from responses and validate against the keyset

Recommendation: keep "all languages must have all keys" as a separate optional job if translations may lag behind `en`.

## 10. Minimal code review rules

Before adding a new key, the author MUST:
- check if a canonical key already exists in `common` or `domain_*`
- place the key in the correct namespace (`feature_*` by default)
- ensure the key/segments are snake_case and contextual
- if backend returns the key, ensure it exists in dictionaries and is covered by CI checks

## 11. Mandatory scan for hardcoded strings in expressions

### 11.1. Rule

Template literals, ternary expressions, string concatenation, and logical expressions frequently contain hardcoded user-facing text mixed with variables. These are easy to miss because the string is not a standalone JSX text node. The implementer MUST scan for ALL of the patterns below.

### 11.2. Patterns to detect

| # | Pattern | Example (BAD) | Fix (GOOD) |
|---|---------|---------------|------------|
| 1 | **Template literal with hardcoded text** | `` `TOTAL ${total} ${unit}` `` | `t('ns.total_with_unit', { total, unit })` |
| 2 | **Ternary with hardcoded strings** | `{unit ? \`TOTAL ${total} ${unit}\` : \`TOTAL ${total}\`}` | `{unit ? t('ns.total_with_unit', { total, unit }) : t('ns.total', { total })}` |
| 3 | **String concatenation** | `"TOTAL " + total + " " + unit` | `t('ns.total_with_unit', { total, unit })` |
| 4 | **Logical expression with hardcoded text** | `{isLoading && "Loading..."}` | `{isLoading && t('common.status.loading')}` |
| 5 | **Hardcoded strings in function args** | `alert("Something went wrong")` | `alert(t('common.errors.something_wrong'))` |
| 6 | **Inline array of hardcoded strings** | `["Active", "Inactive"].map(s => ...)` | Use translation keys for each value |
| 7 | **Constant/module-level arrays with user-facing strings** | `const LABELS = ['JAN', 'FEB', ...]` | Replace with translation keys: `t('common.months.jan')` etc. |
| 8 | **Lookup objects/maps with user-facing values** | `const STATUS = { active: 'Active', inactive: 'Inactive' }` | Replace values with `t()` calls or key-based lookup |
| 9 | **Default values / fallback strings** | `name \|\| "Unknown"` | `name \|\| t('common.status.unknown')` |
| 10 | **Hardcoded text in tagged template literals** | `` css`color: ...; content: "Close"` `` | Move user-facing text to JSX with `t()` |
| 11 | **Conditional JSX text** | `<span>{count > 0 ? "items" : "item"}</span>` | Use `t()` with plural: `t('ns.items_count', { count })` |
| 12 | **Hardcoded prefix/suffix around variables** | `<p>{"Total: " + total}</p>` | `<p>{t('ns.total_label', { total })}</p>` |
| 13 | **Toast / notification messages** | `toast.success("Saved successfully")` | `toast.success(t('common.status.saved'))` |
| 14 | **Placeholder / aria-label strings** | `placeholder="Search..."` | `placeholder={t('common.actions.search')}` |
| 15 | **Title / tooltip strings** | `title="Click to edit"` | `title={t('ns.click_to_edit')}` |

### 11.3. How to scan

Scan ALL files in scope for these code signatures:

1. **Backtick strings** containing alphabetic characters (`` ` ``...`` ` ``) — check if any part is user-facing text
2. **Ternary operators** (`? ... : ...`) where either branch contains a string literal or template literal
3. **String concatenation** (`+`) where at least one operand is a string literal with alphabetic characters
4. **Logical expressions** (`&&`, `||`) where the right operand is a string literal
5. **Function calls** (`toast(...)`, `alert(...)`, `confirm(...)`, `console.warn(...)` for user-facing messages, `notify(...)`) with string literal arguments
6. **JSX attribute values** — `placeholder`, `title`, `aria-label`, `aria-placeholder`, `alt` with hardcoded strings
7. **Default parameter values** and **fallback values** (`??`, `||`) with hardcoded strings
8. **Constant/module-level arrays** (`const LABELS = [...]`, `const MONTHS = [...]`) — any array of string literals containing alphabetic characters that are rendered in the UI (used in formatters, labels, axis ticks, headers, tabs, etc.)
9. **Lookup objects/maps** (`const STATUS_MAP = { key: 'Label' }`, `Record<string, string>`) — any object whose values are user-facing strings rendered in the UI

### 11.4. What to report

Add each detected pattern to the main output table with the same format. For template literals and concatenations, show the **full expression** in the "String" column so the user sees the context:

| # | String | Action | Key | Namespace | Replace in |
|---|--------|--------|-----|-----------|------------|
| N | `` `TOTAL ${total} ${unit}` `` | ADD → feature | total_with_unit | feature_orders | OrderSummary.tsx:42 |
| N+1 | `` `TOTAL ${total}` `` | ADD → feature | total | feature_orders | OrderSummary.tsx:42 |

### 11.5. Translation key design for expressions

When a hardcoded string contains embedded variables, design the translation key to use i18next interpolation:

- `` `TOTAL ${total} ${unit}` `` → key value: `"TOTAL {{total}} {{unit}}"` → usage: `t('ns.total_with_unit', { total, unit })`
- `` `${count} items selected` `` → key value: `"{{count}} items selected"` → usage: `t('ns.items_selected', { count })`
- `"Hello, " + name + "!"` → key value: `"Hello, {{name}}!"` → usage: `t('ns.greeting', { name })`

When a ternary is used purely for pluralization, prefer i18next plural forms over two separate keys:
- `count === 1 ? "item" : "items"` → `"items_count_one": "{{count}} item"`, `"items_count_other": "{{count}} items"` → `t('ns.items_count', { count })`

## 12. Mandatory scan for API-driven data patterns

### 12.1. Rule

When applying i18n to a feature, the implementer MUST scan every component for **dropdowns, selects, radio groups, option lists, or any UI element that renders data from props/API as user-visible text**.

Common code patterns to look for:
- `SelectOption[]` or `{ value: string; label: string }` arrays
- `.map(option => <Item>{option.label}</Item>)`
- Props named `options`, `items`, `choices` passed from parent or fetched from API

### 12.2. What to do when found

If a component renders option labels from a `{ value, label }` data shape:

1. Flag it with action `CONTRACT → domain_<name>` in the output table
2. **Output a separate "API-driven data detected" table** listing each affected dropdown:

| Component | Field | Current type | Proposed contract | Domain path |
|-----------|-------|-------------|-------------------|-------------|
| ExampleForm | sex | `{ value, label }` | `{ value, i18n_key }` → `t('domain_person.' + opt.i18n_key)` | domain_person |
| ExampleForm | race | `{ value, label }` | `{ value, i18n_key }` → `t('domain_person.' + opt.i18n_key)` | domain_person |

3. **Ask the user to verify**: "These dropdowns appear to receive data from the API. Per section 5.2, the backend should return `{ value, i18n_key }` instead of `{ value, label }`. **Please confirm which of these are truly API-driven vs hardcoded**, so I can apply the correct contract."
4. Only implement after user confirms the mappings

### 12.3. What to do when NOT found

If no API-driven data patterns are found, **explicitly state** in the output:

> **API-driven data check:** No dropdown/select patterns with `{ value, label }` found in this feature.

This ensures the user always sees that the check was performed.

### 12.4. Implementation when confirmed

When the user confirms a dropdown is API-driven:
- Change the type from `{ value: string; label: string }` to `{ value: string; i18n_key: string }` (leaf key from backend)
- Update rendering logic: `option.label` → `t('domain_<name>.' + option.i18n_key)` (UI adds path)
- Add all option labels to the appropriate `domain_*` locale files
- Update any utility functions (e.g. `findLabel`, `renderDropdownItems`) to use `t()`
