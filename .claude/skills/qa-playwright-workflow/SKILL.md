---
name: qa-playwright-workflow
description: Orchestrates full QA pipeline from user story to test execution. Fetches stories from URLs, delegates test case generation and Playwright automation to specialized sub-agents, and produces test suites with execution reports.
metadata:
  version: 1.2.0
---

# QA Workflow

Orchestrates the full QA pipeline: story → test cases → Playwright spec → run tests → report results.

**Scope**: Takes a user story, collects all required inputs, delegates test case generation to qa-test-case-creator and Playwright spec creation + test execution to qa-playwright-automation, then presents concise summary and offers to open Playwright HTML report. Uses Playwright's built-in HTML report. Does not analyze, fix, or generate artifacts itself — orchestrator only. Does not modify story files.

## Critical Rules

- Create task list. Execute in strict order. Never skip tasks.
- Collect ALL inputs (story, base URL, automation) before proceeding. Use AskQuestion for missing inputs.
- Task 3 only if user said "yes" to automation. If "no" → skip to Task 4.
- Orchestrator only — delegate ALL work to sub-skills. Never analyze/fix/generate yourself.
- Never modify original story file. Output only markdown. All files to `.playwright-output/`.
- **Multiple stories in Task 3: ALWAYS sequential, NEVER parallel.** Each qa-playwright-automation sub-agent itself spawns multiple nested sub-agents and browser sessions. Running multiple stories in parallel causes combinatorial agent explosion (20+ concurrent agents) and API overload. Run one story at a time: spawn agent → wait for completion → spawn next.

## Workflow

### Task 1 — COLLECT INPUTS

Collect story source, base URL, automation intent. Follow [collect-inputs.md](references/collect-inputs.md).

**Gate**: All inputs collected and validated. Story file exists.

### Task 2 — CREATE TEST CASES

Delegate to qa-test-case-creator via sub-agent. Follow [create-test-cases.md](references/create-test-cases.md).

**Gate**: Test suite path collected.

### Task 3 — CREATE & RUN PLAYWRIGHT TESTS

Delegate to qa-playwright-automation via sub-agent. Follow [create-run-playwright.md](references/create-run-playwright.md).

**Condition**: Only if user said "yes" to automation. If "no" → skip to Task 4.

**Gate**: Test results collected.

### Task 4 — REPORT RESULTS

Present summary and offer to open HTML report (if was generated). Follow [report-results.md](references/report-results.md).

**Gate**: Summary presented.

## Examples

### Full pipeline

User: "Test story `story-file.md` at http://localhost:3000"

Flow: COLLECT → CREATE TEST CASES → CREATE & RUN TESTS → REPORT

Result: Test suite + spec + HTML report with videos.

### Test cases only

User: "Generate test cases for `story-file.md` at http://localhost:3000" (says "no" to automation)

Flow: COLLECT → CREATE TEST CASES → REPORT

Result: Test suite only.

## References

- `references/rules.md` — Binding ALWAYS/NEVER rules for orchestration, input collection, and delegation
- `references/collect-inputs.md` — Task 1 (COLLECT INPUTS) execution steps
- `references/create-test-cases.md` — Task 2 (CREATE TEST CASES) execution steps with sub-agent prompt
- `references/create-run-playwright.md` — Task 3 (CREATE & RUN PLAYWRIGHT TESTS) execution steps with sub-agent prompt
- `references/report-results.md` — Task 4 (REPORT RESULTS) execution steps

## Assets

None. Uses Playwright's built-in HTML report instead of custom report template.
