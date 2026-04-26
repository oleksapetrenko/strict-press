# Task 6 — HEAL: Execution Steps

Only executed after Task 5 (RUN) when one or more tests fail. PRE-FAILED TCs (marked with `// BUG:` or `// FAIL:` during GENERATE) are expected to fail — they are NOT candidates for healing. Only heal tests that failed unexpectedly.

---

## Step 1: Check playwright-cli Binary

Verify the `playwright-cli` skill is available. If not found → STOP: "playwright-cli skill not found. Run qa-playwright-env-setup first."

---

## Step 2: Use playwright-cli to Heal Tests

### 2.1: Get Test IDs and Split Into Batches

From Task 5 RUN output, collect the list of unexpectedly failing tests. Exclude PRE-FAILED tests (those with `// BUG:` or `// FAIL:` comments).

**Batch split**: Group into batches of **5–8 tests**. Process batches **sequentially** — complete step 2.2 for all tests in a batch, re-run that batch, then move to the next.

After each batch, run only that batch's spec files:
```bash
cd .playwright-output && SUITE_SLUG=[suite-slug] BASE_URL="[BASE_URL]" \
  npx playwright test [space-separated list of ac files for this batch] --project=chromium
```

Log batch result before proceeding:
```
[playwright] Heal Batch [N]/[total]: [K] fixed, [J] app bugs, [M] timing bugs, [L] env bugs
```

**Important**: Note the full relative path for each failing test (e.g. `test-suites/[SUITE_SLUG]/ac-2.spec.ts`) — you will need it when reading, editing, and passing to the batch rerun command.

### 2.2: Classify Failure Type, Then Act

Parse the error message from test output to determine category **before** any browser inspection:

**LOCATOR** — element not found or ambiguous (`strict mode violation`, `resolved to N elements`, `locator.*not found`). Browser inspection required → Locator path.

**APP BUG** — element found but value wrong (`Expected: ... Received: ...`, wrong URL, wrong enum, wrong field). The app contradicts the AC. Freeze immediately — 0 browser calls. Add `// FAIL: app bug`.

**TIMING** — waited for something and timed out (`Timeout [N]ms exceeded`). May be fixable. One browser inspection attempt → Timing path.

**ENV BUG** — server unreachable (`net::ERR_*`, `connection refused`, `Test was interrupted`). Problem is in the environment, not the test. Freeze immediately — 0 browser calls. Add `// FAIL: env bug`.

---

**LOCATOR path** — browser inspection required

Before processing the first LOCATOR test in the batch, open one heal session that stays open for the entire batch loop:
```bash
cd .playwright-output
playwright-cli -s=[SUITE_SLUG]-heal open &
playwright-cli list
```
Verify `[SUITE_SLUG]-heal` appears in `list`. If not → sleep 2s, retry `list` once. If still not found → STOP: "Heal session failed to open."

For each LOCATOR test:
1. Navigate and snapshot:
```bash
playwright-cli -s=[SUITE_SLUG]-heal goto [BASE_URL]
playwright-cli -s=[SUITE_SLUG]-heal snapshot
```
If a recon screenshot exists in `.playwright-output/[SUITE_SLUG]/recon-screenshots/`, check it first.
2. Does DOM contain expected element under a different locator?
   - **YES** → update locator in spec file, re-run. Category: **FIXED**
   - **NO** → `// FAIL: app bug — element not in DOM`. Category: **APP BUG**

---

**TIMING path** — one inspection attempt

Using the heal session (open it if not already open — same commands as LOCATOR path):
1. Navigate to page, snapshot
2. Is the waited element/state present but timing out? Common causes:
   - `waitForLoadState('networkidle')` on a page with polling → replace with `waitForSelector` or `toBeVisible`
   - `waitForResponse` filter too broad / too narrow → tighten filter to specific endpoint
   - Element renders after animation delay → add `{ timeout: 5000 }` to the specific expect
3. If wait strategy is fixable → fix it, re-run. Category: **FIXED**
4. If element genuinely never appears or state never reached → `// FAIL: timing bug — [what was waited for and what happened]`. Category: **TIMING BUG**

---

**APP BUG / ENV BUG path** — frozen immediately, 0 browser

Add ONE comment ABOVE the test, touch nothing else:
- `// FAIL: app bug — [what app does] vs [what AC expects]`
- `// FAIL: env bug — [description]`

Leave the test failing. Move to next test.

FORBIDDEN on all freeze paths: do not change assertions to match the buggy app behavior (no inverting, relaxing, or removing `expect()` calls). Never use `test.fixme()`.

```typescript
// FAIL: app bug — overflow is true, AC-5.3 requires false
test('tc-043-overflow', async ({ page }) => {
  expect(overflow).toBe(false);  // unchanged — fails — bug is visible ✓
});
```

After all batches are processed, close the heal session:
```bash
playwright-cli -s=[SUITE_SLUG]-heal close
```

---

## Step 3: Review Healer Output

Read updated spec files and verify:
1. No `test.fixme()` anywhere → if found, proceed to Step 4 (Manual Fallback)
2. All non-locator failures have `// FAIL` comments and are still failing

If clean → Step 5. If `test.fixme()` found → Step 4.

---

## Step 4: Manual Healing Fallback (only if validation failed)

Execute manual healing following `references/heal-manual.md`:

1. For each test with `test.fixme()`: remove it, add `// FAIL: app bug` or `// FAIL: env bug` comment, re-run to confirm it fails
2. Keep valid locator fixes from healer

---

## Step 5: Report Healer Results

Write `.playwright-output/[SUITE_SLUG]/heal-report.md` with:
- Fixed count (locator updates → now passing) — test names
- App bug count (still failing with `// FAIL: app bug`) — test names + what app does vs what AC expects
- Env bug count (still failing with `// FAIL: env bug`) — test names + description

Report the same summary to the user.

**Validation gate**: `[SUITE_SLUG]/heal-report.md` written. Every originally failing test is either passing (locator fixed) or still failing with a `// FAIL` comment. No tests skipped. No `test.fixme()` anywhere.

---

## Step 6: Regenerate HTML Report

After all heals are applied, run the **full suite** with HTML reporter to produce an up-to-date report:

```bash
cd .playwright-output && SUITE_SLUG=[suite-slug] BASE_URL="[BASE_URL]" npx playwright test "test-suites/[suite-slug]/" --reporter=html
```

This overwrites the stale report from Task 5 (RUN) with post-heal results. The HTML report path is unchanged: `.playwright-output/playwright-report/` (or per-suite path configured in `playwright.config.ts`).

**Validation gate**: HTML report reflects post-heal pass/fail counts.
