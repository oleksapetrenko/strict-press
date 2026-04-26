# Task 4 — Report Results: Execution Steps

Strict step-by-step procedure for Task 4. Execute in order. Do not skip steps.

---

## Step 0: Gather All Results

Collect all output information from Tasks 1–3:

- **Test suite path** — from Task 2
- **Spec file path** — from Task 3
- **Passed count** — from Task 3
- **Failed count** — from Task 3
- **Total count** — from Task 3
- **HTML report path** — from Task 3

If automation ran (Task 3 executed), also read these files if they exist:
- `.playwright-output/[SUITE_SLUG]/run-results.md` — failing test names + error summaries
- `.playwright-output/[SUITE_SLUG]/heal-report.md` — fixed / app bug / timing bug / env bug breakdown

---

## Step 1: Present Summary to User

Output a concise summary to console/response (do NOT create files, do NOT write QA_REPORT.md):

```
OK: QA Workflow Complete

Test Results:
- Passed: [PASSED]/[TOTAL] ([PERCENTAGE]%)
- Failed: [FAILED]/[TOTAL]
- Skipped: [SKIPPED]

[If heal ran:]
Heal Summary:
- Fixed: [K] (locator / timing fixes)
- App bugs: [J] (spec requirement not met)
- Timing bugs: [M] (wait strategy issues)
- Env bugs: [L] (infra / data issues)

[If any app bugs:]
Failing tests (app bugs):
- [test name] — [what app does] vs [what AC expects]
- ...

Deliverables:
- Test Suite: [test-suite-path]
- Playwright Spec: [spec-path]
- HTML Report: [html-report-path]

[If failures exist:]
WARN: [FAILED] test(s) failed - see HTML report for details, videos, and traces
```

---

## Step 2: Open HTML Report

**REQUIRED: Call the AskUserQuestion tool** (not plain text). Do NOT write the question as prose — invoke the tool explicitly before responding.

Question to ask:
- "Open the interactive Playwright HTML report?"
- Options: "Yes — open in browser" / "No — skip"

If **Yes**:
1. Kill any previously running Playwright report server on the same port.
2. Start `npx playwright show-report` for the current suite.
3. Verify server is reachable (HTTP check), then tell the user the local URL.

**Validation gate**: Summary presented to user. Workflow complete.
