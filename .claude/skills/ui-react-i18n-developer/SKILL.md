---
name: ui-react-i18n-developer
description: Implement internationalization (i18n) best practices for React applications and mobile applications to support multiple languages and locales.
allowed-tools: Bash, Shell, Read, Write, Edit, Glob, Grep, LS
metadata:
  version: 2.1
  category: ui-development
  tags: [react, i18n, internationalization, localization, i18next, translations, locale]
---

# UI React i18n Developer

## Overview

Use this skill when you need to implement internationalization (i18n) for React web and mobile applications to support multiple languages and locales. It follows a structured workflow to extract hardcoded strings, organize translations, and apply i18n best practices following project conventions.

**Scope**: This skill handles i18n setup, string extraction, translation file organization, namespace management, backend i18n key contracts, and locale-aware formatting.

## Critical Prerequisites

- **Rules**: You MUST STRICTLY FOLLOW all rules from [rules.md](references/rules.md) in every task.
- **Best Practices**: Follow [best-practices.md](references/best-practices.md) for implementation patterns and guidelines.
- **Examples**: See [example.md](references/example.md) for code examples and contract patterns.
- **When unsure**: Ask the user (see "When to ask the user" below).
- **Before implementing**: Output a compact confirmation table and proceed only after user confirms.

## Workflow

**CRITICAL RULE**: When this skill is invoked, you MUST immediately create the following tasks (TODO) structure.

1. **Step 1 - CLARIFY**: Determine path, languages, namespaces
2. **Step 2 - READ**: Read style guide and all locale files
3. **Step 3 - DETECT SCOPE**: Analyze scope, output scope summary
4. **Step 4 - SCAN**: Scan for hardcoded strings (plain + expression-embedded), API keys, API-driven dropdowns, i18n_key coverage
5. **Step 5 - CATEGORIZE**: Categorize strings (REUSE → common → domain → feature → api → validation)
6. **Step 6 - CONFIRM**: Output compact confirmation (header + table + Proceed?)
7. **Step 7 - IMPLEMENT**: Add keys, replace strings, register namespaces
8. **Step 8 - VERIFY**: Verify keys exist, params match, snake_case, re-scan for missed hardcoded strings

### When to ask the user

- **Reuse vs new key** — If a string could match an existing key (same meaning) but you are not sure, list the candidate existing key(s) and the proposed new key, and ask: "Reuse `common.actions.save` or create new key `feature_xyz.save_button`?"
- **Expanding `common`** — Ask before adding new groups (see [rules.md](references/rules.md) section 6.1).
- **Create new locale vs reuse** — If adding a new language or namespace and the project already has a structure, confirm: "Add `uk` under `public/locales/uk/` with same namespaces as `en`?" or "Reuse existing `common` namespace for these keys?"
- **Naming style** — If the project mixes styles or has no clear convention, ask: "Use snake_case keys and namespace-per-file (e.g. `feature_cart`), or follow existing pattern in this file?"
- **Ambiguous feature ownership** — When a string could belong to multiple features or it's unclear which feature owns it, ask.

### Before implementation: compact confirmation output

**Rule:** Output a **compact** confirmation block. Minimal text, table-first. User must quickly understand what will change.

**Format — short header + table:**

```
i18n plan: N keys, M files, L namespaces
────────────────────────────────────────
| # | String | Action | Key | Namespace | Replace in |
|---|--------|--------|-----|-----------|------------|
| 1 | "Save" | REUSE | actions.save | common | Button.tsx:12 |
| 2 | "Add to cart" | ADD → feature | add_to_cart | feature_cart | CartButton.tsx:8 |
────────────────────────────────────────
```

- **Header:** One line: `N keys, M files, L namespaces`. No long scope paragraphs.
- **Table:** All strings. Columns: #, String (short), Action, Key, Namespace, Replace in. Omit Locales if same for all.
- **Footer:** Single question. No extra explanation.
- **Scope details** (namespace plan, API-driven check): only if non-obvious; keep to 2–3 bullet points max. Prefer putting them **after** the table or in a collapsible block.

For Action values and full rules, see [rules.md](references/rules.md).

### Step 1 - CLARIFY

**Purpose**: Determine path to locale files, default language, supported languages, and existing namespaces.

**How to execute**: 

If path is not obvious from the codebase or not provided by user, use AskUserQuestion to gather project locales path:

#### Translation files location
   - question: "Where the translation files should be located?"
   - header: "Translation files location"
   - multiSelect: false
   - options:
     - public/locales/<lang>/
     - src/locales/<lang>/
     - type the path

If languages are not obvious from the codebase or not provided by user, use AskUserQuestion to gather languages:
#### Which languages the App should support?
- question: "Which languages the App should support?"
- header: "Languages"
- multiSelect: false


**Next Step**: Proceed to Step 2 after clarification is complete.

### Step 2 - READ

**Purpose**: Read style guide and all locale files to build a full key inventory.

**How to execute**:
- Read [rules.md](references/rules.md) to understand namespace, key, and reuse rules.
- Read ALL existing locale files (every namespace for the default language) to build a full inventory of existing keys and their values. This is **MANDATORY** before proposing any new keys.

**Validation gate**: Full key inventory built from all existing locale files.

**Next Step**: Proceed to Step 3 after reading is complete.

### Step 3 - DETECT SCOPE

**Purpose**: Analyze what is being localized to determine the correct namespace strategy.

**How to execute**: Follow [rules.md](references/rules.md) section 6.5 scope classification.

**3a. Identify all features/domains present.** For each file being localized:
- Check its directory path (e.g. `src/features/cart/` → `feature_cart`)
- Check its imports — does it pull from multiple feature directories?
- Check the component names and their conceptual domain

**3b. Classify scope and categorize strings** per [rules.md](references/rules.md) scope table and categorization order.

**3c. Scope summary** — keep brief. Example: `Scope: page with multi-feature imports. Plan: common + domain_* + feature_*`

**Validation gate**: Scope classified, namespace strategy determined.

**Next Step**: Proceed to Step 4 after scope detection is complete.

### Step 4 - SCAN

**Purpose**: Scan specified files for ALL hardcoded user-facing strings, including those hidden inside expressions, and API-driven data patterns.

**How to execute**: Perform THREE mandatory scan passes on every file in scope:

**Pass 1 — Plain hardcoded strings:** Scan for hardcoded user-facing strings in JSX text nodes, JSX attributes (labels, buttons, placeholders, titles, aria-labels, error messages), and string literals assigned to variables rendered in JSX.

**Pass 2 — Hardcoded strings in expressions (section 11):** Scan for hardcoded text inside template literals, ternary expressions, string concatenation, logical expressions, function arguments (toast/alert/confirm), default/fallback values, conditional JSX text, constant/module-level arrays of strings (e.g. `const MONTHS = ['JAN', ...]`), and lookup objects with user-facing values. Follow ALL 15 patterns from [rules.md](references/rules.md) section 11.2. This pass catches strings like `` `TOTAL ${total} ${unit}` ``, `{condition && "Loading..."}`, `"Error: " + message`, `name || "Unknown"`, and `const LABELS = ['Jan', 'Feb', ...]`.

**Pass 3 — API-driven data:** Scan for API-driven dropdowns/selects with `{ value, label }` — see [rules.md](references/rules.md) section 12.

**i18n_key verification:** Collect all `i18n_key` values used in options, filters, tabs, or similar data. Trace the `t()` call to determine the domain path (e.g. `domain_patient.sex`, `domain_rx.filter`). Cross-check each key against the locale files — if a key is missing, add it to the output table as `ADD → domain_<name>`.

**Validation gate**: All three scan passes completed. All hardcoded strings (plain AND expression-embedded) and API patterns identified.

**Next Step**: Proceed to Step 5 after scanning is complete.

### Step 5 - CATEGORIZE

**Purpose**: Assign each string to the correct namespace using the categorization order.

**How to execute**: Apply the categorization order from [rules.md](references/rules.md) section 6.5 (REUSE → common → domain → feature → api → validation). If unsure, ask with a short table (candidate existing key vs proposed new key).

**Validation gate**: Every string categorized with action and target namespace.

**Next Step**: Proceed to Step 6 after categorization is complete.

### Step 6 - CONFIRM

**Purpose**: Output compact confirmation for user review before implementation.

**How to execute**: Output per "Before implementation: compact confirmation output" format above — short header (N keys, M files), then table, then "Proceed?". Put scope/namespace details after the table or omit if obvious. No long text blocks before the table.

**Validation gate**: User confirms with "y" or "Proceed". Do NOT implement without confirmation.

**Next Step**: Proceed to Step 7 only after user confirms.

### Step 7 - IMPLEMENT

**Purpose**: Add translation keys and replace hardcoded strings.

**How to execute**: Only after user confirms:
- Add keys to locale JSON files for all supported languages
- Replace hardcoded strings with `t(key)` or `t(key, params)`
- For API keys: use `t(\`${path}.${response.i18n_key}\`, response.params)` (backend sends leaf key only; UI adds path — see [rules.md](references/rules.md))
- Register any new namespace files in the i18n config

**Validation gate**: All strings from the confirmed table are implemented.

**Next Step**: Proceed to Step 8 after implementation is complete.

### Step 8 - VERIFY

**Purpose**: Verify correctness of the implementation AND confirm no hardcoded strings were missed.

**How to execute**:

**8a. Key correctness checks:**
- Ensure all keys exist in dictionaries for all supported languages
- Ensure params match placeholders
- Ensure no duplicate keys within a namespace
- Ensure key segments are snake_case (see [rules.md](references/rules.md))
- **i18n_key coverage:** Verify every `i18n_key` used in options/filters/tabs has a corresponding key in the domain locale files (e.g. `domain_patient.sex.other`, `domain_rx.filter.exceptions`)

**8b. Post-implementation hardcoded string re-scan:**
Re-scan ALL modified files for any remaining hardcoded strings that were missed during Step 4. Specifically check:
- Template literals (`` ` `` ... `` ` ``) containing alphabetic text alongside `${...}` expressions
- Ternary expressions (`? ... : ...`) where either branch is a string literal or template literal with text
- String concatenation where any operand is a hardcoded string with alphabetic characters
- Logical expressions (`&&`, `||`, `??`) where the right side is a hardcoded string
- Toast/alert/confirm/notification calls with string arguments
- JSX attributes (`placeholder`, `title`, `aria-label`, `alt`) still using hardcoded strings
- Constant/module-level arrays of strings (e.g. `const MONTHS = ['JAN', ...]`) used in UI rendering
- Lookup objects/maps whose values are user-facing strings

If any missed strings are found, report them and fix before marking complete.

**8c. Output verification summary:**
```
Verification: ✓ N keys in M namespaces, all languages covered
Re-scan: ✓ No remaining hardcoded strings found (or: ✗ Found X missed strings — fixed)
```

**Validation gate**: All verification checks (8a + 8b) pass.

## Examples

See [example.md](references/example.md) for translation files, API responses, implementation patterns, and frontend usage examples.

### Example 1: i18n for existing feature

**User says**: "Apply i18n to the patient details page."

**Actions**:
1. Step 1: Clarify locale path, languages, namespaces
2. Step 2: Read rules and all existing locale files
3. Step 3: Detect scope — single feature, `feature_patient_details`
4. Step 4: Scan for hardcoded strings and API-driven dropdowns
5. Step 5: Categorize — generic actions → REUSE from `common`, domain terms → `domain_patient`, feature-specific → `feature_patient_details`
6. Step 6: Output compact confirmation table, wait for user
7. Step 7: Add keys, replace strings, register namespaces
8. Step 8: Verify keys, params, no duplicates

**Result**: All user-facing strings extracted, translation files organized by namespace, API-driven data using `i18n_key` contracts.

### Example 2: New i18n setup

**User says**: "Set up i18n for our React app with English and Spanish."

**Actions**:
1. Step 1: Confirm locale path (`public/locales/<lang>/`), languages (en, es)
2. Step 2: Read rules, no existing locale files
3. Step 3: Detect scope — full app, multiple features
4. Steps 4–6: Scan all components, categorize strings, output confirmation
5. Steps 7–8: Create translation files, replace strings, verify

**Result**: Complete i18n setup with i18next, namespace-organized translation files, all strings extracted.

## Troubleshooting

### Locale path unclear
**Error**: Cannot determine where translation files should live.
**Solution**: Ask the user. Suggest `public/locales/<lang>/` as default. Do not guess.

### Existing translations use inconsistent conventions
**Warning**: Mixed naming styles (camelCase, kebab-case, snake_case) in existing locale files.
**Solution**: Ask the user which convention to follow. Propose migrating to snake_case per rules. Do not change existing keys without approval.

### Backend returns localized strings instead of i18n_key
**Error**: API responses contain translated text instead of translation keys.
**Solution**: Flag in the output table as `CONTRACT → domain_<name>`. Inform the user that backend should return `i18n_key` per the contract rules. Implement frontend-side i18n with placeholder keys and note the required backend change.

### Missing translations for secondary languages
**Warning**: Only primary language (e.g. `en`) has complete translations.
**Solution**: Create key files for all supported languages with placeholder values. Note untranslated keys for the user to address.

## Error Handling

- **Missing locale files**: Step 2 reads all existing locale files. If none exist, proceed with setup mode — create the file structure.
- **Duplicate keys detected**: Step 8 verifies no duplicates within a namespace. If found, report to user and suggest consolidation.
- **User declines confirmation**: If user says "no" at Step 6, revise the plan based on feedback and re-output the table.
- **Ambiguous ownership**: When a string could belong to multiple features, ask the user before proceeding — never guess.

## Summary

- **Follow the rules** ([rules.md](references/rules.md)) — namespace/key rules, scope classification, output table format, hardcoded strings in expressions (section 11), API-driven data scan (section 12).
- **Follow best practices** ([best-practices.md](references/best-practices.md)) — implementation patterns, RTL support, locale-aware formatting.
- **Workflow:** Clarify path → read locale files + rules → detect scope → scan (plain strings + expression-embedded strings + API patterns) → categorize → **compact confirmation (header + table + Proceed?)** → implement after confirm → verify (including re-scan for missed strings).
- **Ask when unsure** — reuse vs new key, expanding common, ambiguous feature ownership.
