# Task 5 — RUN: Execution Steps

Strict step-by-step procedure for Task 5. Execute in order. Do not skip steps.

---

## Step 0: Clear Previous Test Results

Before running, delete the `test-results/[suite-slug]` directory if it exists. This prevents stale results from a previous run mixing with the current one. If the directory does not exist — skip silently.

---

## Step 1: Verify Tests Are Discovered

Run via bash to confirm the spec files are discovered:

```
cd .playwright-output && npx playwright test "test-suites/[suite-slug]/" --list --project=chromium
```

If no tests are listed → STOP. Check that the output path is under `.playwright-output/test-suites/**/*.spec.ts` as required by `playwright.config.ts`.

---

## Step 2: Verify App Is Reachable

Before running tests, confirm the app server responds at `[BASE_URL]`. Use a quick HTTP check with a short timeout (e.g. 5 seconds).

- If reachable → proceed.
- If connection refused, timeout, or error → **STOP**: report that the app is not reachable and ask the user to start the dev server. Do not proceed — an unreachable server causes every test to silently hang for its full timeout, resulting in no output.

---

## Step 3: Run Playwright Tests

**Pre-flight check**: Verify `SUITE_SLUG` (derived from spec folder name, e.g. `us-1-container-list`) and `BASE_URL` (from COLLECT) are known. If either missing — **STOP**. Config auto-derives report, video/trace, and JSON result paths from `SUITE_SLUG`.

Run command (working directory `.playwright-output/`):
```
SUITE_SLUG=[suite-slug] BASE_URL="[BASE_URL]" npx playwright test "test-suites/[suite-slug]/" --project=chromium
```

AC spec files run in parallel across workers (`fullyParallel: true`, `workers: 50%`). Apply a 10-minute wall-clock timeout — if exceeded, **STOP** and report. Do not proceed to HEAL.

---

## Step 3.5: Verify Output Landed in Correct Story Folder

After the run completes, confirm results are in `[suite-slug]/` — not in `default`:

```bash
# Must exist — if missing, SUITE_SLUG was not picked up
ls .playwright-output/[suite-slug]/results.json

# Must NOT exist — if present, slug fell back to default
ls .playwright-output/default/results.json 2>/dev/null && echo "ERROR: results landed in 'default/'"
```

If `default/results.json` is found instead of `[suite-slug]/results.json` → **STOP**.
Report: "Results went to `default/` — SUITE_SLUG env var was not picked up. Check the run command."

---

## Step 4: Check for Infrastructure Errors

If no test summary in output (no passed/failed counts) or error unrelated to test assertions — **STOP** and report raw error. Do not proceed.

## Step 5: Report Results

Extract passed/failed/total counts, failing test names with errors.

Write `.playwright-output/[SUITE_SLUG]/run-results.md` with:
- Passed / Failed / Total counts
- HTML report path: `.playwright-output/playwright-report/[SUITE_SLUG]/`
- Failing tests section: one line per failure — test name + error summary

Report the same summary to the user.

**Validation gate**: `[SUITE_SLUG]/run-results.md` written. User pointed to HTML report for full details.

---

- If all tests passed → workflow complete.
- If any tests failed → proceed to Task 6 (HEAL).

---

## Step 6: Open Interactive Report

Launch the interactive HTML report server. After launching, verify the server is actually reachable and returning a successful response before reporting the URL to the user. If the server is not reachable or returns an error, diagnose and fix before reporting. Do not tell the user the report is open until you have confirmed it is serving correctly.
