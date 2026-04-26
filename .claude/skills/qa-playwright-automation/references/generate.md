# Task 4 — GENERATE: Write Specs from Recon Evidence

**Single-agent, single-pass.** Read `[SUITE_SLUG]/recon.md` once, write all spec files in sequence.

---

## Step 1: Load Test Suite and Write Coverage Plan

Read the test suite file from `Test suite path`. Extract all AC sections and their TCs.

Verify `[SUITE_SLUG]/recon.md` exists in `.playwright-output/`. If missing → STOP: "Recon file not found. Run RECON first."

Before writing any spec file, write `.playwright-output/[SUITE_SLUG]/generate-plan.md`. For each AC: list its TC ids, TC count, evidence status (`all found` or `partial — [what's missing]`), and a Written checkbox `[ ]`. After writing each spec file, update that AC's checkbox to `[x]` using the Edit tool.

Gate: plan file exists with all ACs listed before any `.spec.ts` is written.

---

## Step 2: Write Spec Files

Output: `.playwright-output/test-suites/[SUITE_SLUG]/[ac-id].spec.ts`
One file per AC group. All TCs for the same AC in one `test.describe` block.

### File header

```ts
/// <reference types="node" />
import { test, expect } from '@playwright/test';

if (!process.env.BASE_URL) throw new Error('BASE_URL env var is required');
const baseUrl = process.env.BASE_URL;
const TIMEOUT = 5000; // default for waitForRequest, waitForResponse, toBeVisible, and other waits

test.describe('[AC-ID] — [AC title]', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(baseUrl);
    await page.waitForLoadState('networkidle', { timeout: TIMEOUT }).catch(() => {});
  });
  // tests follow
});
```

Use the `Write` tool to write each spec file. After writing each file, mark it `[x]` in the coverage plan.

**Mocked tests**: Any `test()` that calls `page.route()` must include `{ tag: ['@mocked'] }` as the second argument:

```ts
test('TC-...', { tag: ['@mocked'] }, async ({ page }) => {
  await page.route('**/api/v1/...*', route => route.fulfill({...}));
  // ...
});
```

If all tests in a `test.describe()` use `page.route()`, apply the tag at describe level instead:

```ts
test.describe('...', { tag: ['@mocked'] }, () => {
```

This tag appears as a filterable label in the Playwright HTML report.

Before closing each `test()` block, verify:
1. No always-true assertion — assert exact expected value, not `>=0` or `toBeTruthy()`
2. Every action (click, fill, hover, select) is followed by an `expect`
3. No `waitForTimeout` — use `waitForResponse`, `toBeVisible`, or `waitForLoadState` instead
4. Assertion matches Expected type: color → `toHaveCSS`, count → `toHaveCount`, text → `toContainText`
5. Multi-condition Expected uses `expect.soft()` per condition, not one `expect` for all
6. No `if (await el.isVisible()) { expect... }` — assert unconditionally
7. Spec says element "appears" or "shows" → assert `toBeVisible()` + `toContainText()`, not just an attribute
8. Every `expect` has a failure message as second argument: `'AC-X.Y: what must be true'`
9. `waitForRequest`/`waitForResponse` filter contains only the endpoint URL — never the tested param value

Fix any violation before moving to the next `test()` block.

---

## Step 3: Translate Recon Evidence into Assertions

**One rule: every assertion must trace to a TC requirement or a recon entry — never neither.**

Before writing any `expect()`, check two things:
- Is it required by a TC? If yes → write it. If recon has no evidence for it → add `// FAIL: not observed during recon — [what TC requires]`.
- Is it NOT required by any TC? → only write it if recon explicitly captured it. Otherwise remove it — do not invent assertions.

For elements with `found: false` in the Locator Map:
```ts
// FAIL: not observed during recon — [what TC requires per spec]
await expect(page.getByRole('...', { name: '...' })).toBeVisible();
```

For elements with `found: false` in the Locator Map:
```ts
// FAIL: element not in DOM during recon — [expected element per spec]
await expect(page.getByRole('button', { name: 'Expected Button' })).toBeVisible();
```

For spec/app mismatches found during recon (wrong param names, wrong colors, wrong endpoint):
```ts
// BUG: app sends [actual], spec requires [expected]
await expect(...).toBe('[spec value]');
```

### Source of truth rule

**The spec (AC + test suite) defines what the app SHOULD do. Recon tells you what the app DOES. When they differ, the spec wins — assert the spec value. The test will fail. That failure is the point.**

Never write an assertion that mirrors a buggy observed value. A test that passes because you matched a bug actively hides the bug.

WRONG — assertion mirrors bug, test passes, bug is hidden:
```ts
// Recon saw #83ACFF in futureFills. Spec says it must NOT appear there.
expect(futureFills).toContain('#83ACFF')   // passes — lies about app state
```

CORRECT — assertion matches spec, test fails, bug is visible:
```ts
// BUG: app leaks #83ACFF into future slots — spec requires no color leak
expect(futureFills).not.toContain('#83ACFF')  // fails = bug detected ✓
```

### How to translate

Each recon entry becomes an assertion. Use the Playwright API that directly re-verifies the same property recon measured — not a weaker or broader check. Copy values verbatim from recon for locators and text. For spec requirements (colors, states, param names, counts) assert the spec value, even if recon shows the app returns something different.

For network assertions: always set up `waitForRequest`/`waitForResponse` before triggering the action, then await and assert after. Never put the tested param value in the filter — filter by endpoint only, assert the value on the captured request.

### API parameter rule

API parameter names, enum values, and endpoint paths come from the **test suite** (OpenAPI spec). Recon network evidence is used for `waitForRequest`/`waitForResponse` matchers (actual URLs the app sends). Assertions always use spec-defined values. If recon shows app sends a different URL/param than spec → add `// BUG:` comment, assert spec value.

**NEVER put the tested parameter's value in the `waitForRequest`/`waitForResponse` filter.** Filter only by endpoint + stable structural param. Assert value after capturing.

### PASS or FAIL
- No `test.skip()`, no `test.fixme()`, no conditional assertions
- No `if (await el.isVisible()) { expect... }` wrapping
- Every `expect()` is unconditional
- **Always add human-readable failure message** to every `expect()` and `expect.soft()`:
  `{ message: 'AC-X.Y: what should be true' }` or second arg for `expect.soft`

---

## Step 4: Validate

Read `[SUITE_SLUG]/generate-plan.md` — every AC row must be `[x]`. If any `[ ]` remains → write that spec file first.

Run: `cd .playwright-output && npx playwright test "test-suites/[SUITE_SLUG]/" --list --project=chromium`

Report:
- Expected TC count: sum of counts from the coverage plan
- Discovered TC count: from `--list` output — must match exactly
- Tests with `// FAIL:` or `// BUG:` comments (expected failures — leave them failing)
- Any `test.skip` found → remove it, rewrite as failing test

Gate: all plan rows `[x]`, TC count matches, all tests discovered, no skips.
