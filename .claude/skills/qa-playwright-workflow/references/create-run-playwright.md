# Task 3 — Create & Run Playwright Tests: Execution Steps

Strict step-by-step procedure for Task 3. Execute in order. Do not skip steps.

---

## Step 0: Prepare Inputs

Gather from Tasks 1 and 2:
- **Test suite path**: output path from Task 2
- **Base URL**: from Task 1
- **Suite slug**: derived from test suite filename (e.g. `us-3-performance-overview`)

Expected output: `test-suites/[suite-slug]/` in `.playwright-output/`, one `[ac-id].spec.ts` per AC.

---

## Step 1: Verify App Is Reachable

HTTP check at `[BASE_URL]` with 5s timeout.

- Reachable → proceed.
- Not reachable → **STOP**: "App server not reachable at [BASE_URL]. Start the dev server and retry."

---

## Step 2: Run qa-playwright-automation as Skill (inline — no sub-agent)

**Read and execute `.claude/skills/qa-playwright-automation/SKILL.md` directly in the current session.** Do NOT spawn a sub-agent for the full automation flow.

Pass:
- Test suite path: `[TEST_SUITE_PATH]`
- Base URL: `[BASE_URL]`
- Suite slug: `[SUITE_SLUG]`

The skill internally spawns a sub-agent only for RECON. GENERATE and HEAL run inline in the current session.

**If multiple stories**: process one story at a time. Complete the full automation flow for story N before starting story N+1.

---

## Step 3: Collect Results

After the skill completes, collect:
- **Spec files path** — `.playwright-output/test-suites/[suite-slug]/`
- **Test results** — passed, failed, total counts
- **HTML report path** — `.playwright-output/playwright-report/[suite-slug]/`

If the skill reports an error → **STOP** and report to user. Do not proceed to Task 4.

**Validation gate**: Test results collected. Proceed to Task 4.
