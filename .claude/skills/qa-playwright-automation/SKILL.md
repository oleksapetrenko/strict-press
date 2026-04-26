---
name: qa-playwright-automation
description: Converts test suite markdown to executable `.spec.ts` files via full live browser RECON + evidence-based GENERATE. RECON sweeps the app once using `playwright-cli` (Bash) to collect all locators, network URLs, visual values, and interaction evidence. GENERATE writes all specs from that evidence — no live browser calls. Healer fixes failures with playwright-cli inspection. Never hides bugs with test.fixme.
metadata:
  version: 4.1.0
---

# QA Playwright Automation

Converts test suite markdown → `.spec.ts` → runs tests → reports results with videos and traces.

**Scope**: Reads test suite, runs full RECON sweep (all interactions, hovers, network, DOM queries, mock schemas) via `playwright-cli` Bash commands, writes all `.spec.ts` files from collected evidence — no browser calls in GENERATE. Runs `npx playwright test`, heals unexpected failures with `playwright-cli` inspection.

## Critical Rules

- Create task list. Execute in strict order. Never skip tasks. Prefix every task subject with `[playwright]` (e.g. `[playwright] Collect`, `[playwright] Setup`, `[playwright] Generate`).
- Save one `.spec.ts` per AC to `.playwright-output/test-suites/[suite-slug]/[ac-id].spec.ts` (e.g. `f-001-containers/ac-1.spec.ts`). Each AC file contains all TCs for that AC inside a `test.describe`. Never put all ACs in one file.
- Test suite file + Base URL required. If missing → STOP.
- `playwright-cli` skill required for RECON and HEAL. Check `playwright-cli` skills exists. If missing → run `qa-playwright-env-setup` first.
- Map EVERY TC to one `test()`. Never skip TCs. Never modify test suite markdown.
- Always Create + Run. Pass `BASE_URL`. `SUITE_SLUG` is auto-derived from the test path by the config.
- **NEVER create Playwright files in project root**: All Playwright environment related files MUST be in `.playwright-output/` only. If any tool creates files in root, delete them and fix root cause.
- **NEVER read application source code**: All locators and page structure MUST come from the live browser via `playwright-cli snapshot` and `playwright-cli eval`. If you cannot discover a locator via CLI → mark the test with `// FAIL: locator not found at generation time` and move on.
- **STOP on repeated CLI failure**: If any `playwright-cli` command fails or returns an error on **2 consecutive attempts** for the same operation → **STOP immediately** and report the exact error. Do NOT try alternative approaches or workarounds. Report: `"playwright-cli [command] failed after 2 attempts: [error message]. Aborting."` This allows the caller to diagnose the root cause instead of burning tokens in a loop.
- **Always close the browser session after RECON**: Run `playwright-cli -s=[SESSION] close` after RECON completes. Never leave stale sessions.

## Flow

COLLECT → SETUP → RECON → GENERATE → RUN → HEAL (if failures)

**Recording**: Videos, traces, screenshots on failure only (configured in `playwright.config.ts`).

**Browser tool**: `playwright-cli` via Bash. Each command is one Bash call. Session persists across calls via `-s=[SESSION_NAME]`. RECON runs in a subagent — all snapshot and network output stays in the subagent context. The main agent reads only the compact `[SUITE_SLUG]/recon.md`.

**Session naming**: Use `[SUITE_SLUG]-recon` as session name (e.g. `us-3-performance-overview-recon`).

## Workflow

### Task 1 — COLLECT

Validate test suite file and collect inputs (test suite path, Base URL, run mode). Follow [collect.md](references/collect.md).

**Gate**: Test suite + Base URL confirmed, mode determined. If missing → STOP.

### Task 2 — SETUP

**Check if env already exists** before invoking setup. Use `ls` (Bash) to verify all five paths:
- `.playwright-output/package.json`
- `.playwright-output/playwright.config.ts`
- `.playwright-output/test-suites/seed.spec.ts`
- `.playwright-output/node_modules/@playwright/test`
- check `playwright-cli` skills are availbale

If **all five exist** → skip `qa-playwright-env-setup` entirely and proceed.

If **any is missing** → invoke skill `qa-playwright-env-setup` via subagent. If it reports "Restart Claude Code session" → **STOP and relay that message to user**. Otherwise if it fails → STOP.

**Gate**: all five paths confirmed, `playwright-cli` binary confirmed.

### Task 3 — RECON (subagent)

Spawn a subagent to run the full RECON sweep. All `playwright-cli` Bash output — snapshots, network responses, eval results — stays in the subagent context and is discarded when it exits. The main agent reads only the compact `[SUITE_SLUG]/recon.md` that the subagent writes.

**Subagent prompt template**:

```
Run RECON for the QA automation test suite.

Inputs:
- Test suite path: [TEST_SUITE_PATH]
- Base URL: [BASE_URL]
- Suite slug: [SUITE_SLUG]
- Working directory for all Bash calls: .playwright-output/

Use the `playwright-cli` skill for all browser commands and command syntax reference.

Follow the full RECON procedure in `.claude/skills/qa-playwright-automation/references/recon.md` (Steps 0–6).

Output:
- .playwright-output/[SUITE_SLUG]/recon.md — complete evidence map
- .playwright-output/[SUITE_SLUG]/recon-plan.md — evidence plan
- .playwright-output/[SUITE_SLUG]/recon-screenshots/ — screenshots

Close the browser session when done: `playwright-cli -s=[SUITE_SLUG]-recon close`

**If STOP is triggered for any reason** (2-failure rule, missing data, any error) — run the close command first, then stop. Never exit with an open session.

Do not return snapshot or network output — confirm only that [SUITE_SLUG]/recon.md was written and list any ❌ locators found.
```

**Gate**: `[SUITE_SLUG]/recon.md` exists in `.playwright-output/`. Browser session closed.

### Task 4 — GENERATE (single-agent, single-pass)

**No subagents. No batching. No browser calls.** One agent reads recon, writes all spec files.

Follow [generate.md](references/generate.md).

1. Read `[SUITE_SLUG]/recon.md` once.
2. Write all `.spec.ts` files in sequence — one file per AC, all TCs for that AC inside one `test.describe`.
3. Every assertion traces to a specific recon entry. Values copied verbatim. Nothing invented.
4. Validate: `--list` confirms TC count matches.

**Gate**: One spec file per AC. Total `test()` count matches TC count. No skips.

### Task 5 — RUN

Execute tests via `npx playwright test`. Follow [run.md](references/run.md).

**Gate**: Results collected, HTML report path provided. If all pass → done.

### Task 6 — HEAL (single-agent)

**No subagents.** One agent processes all unexpected failures sequentially. Follow [heal.md](references/heal.md).

1. Collect unexpected failures from Task 5 RUN output (exclude PRE-FAILED tests).
2. For each failure: classify by error pattern (LOCATOR / APP BUG / TIMING / ENV BUG). APP BUG + ENV BUG → `// FAIL:` comment, 0 browser. LOCATOR + TIMING → `playwright-cli` inspection → fix or `// FAIL:`.
3. Re-run only the affected spec files after all fixes applied.

**Gate**: Every unexpected failure is either passing (locator fixed) or has `// FAIL` comment. No `test.fixme()` anywhere.


## Examples

User: "Run tests for `test-suites/story-name.md` at http://localhost:3000" → COLLECT → SETUP → RECON (playwright-cli sweep) → GENERATE (from evidence, 0 browser) → RUN → HEAL (if failures) → HTML report with videos/traces

## References

- `references/rules.md` — Binding ALWAYS/NEVER rules and mapping tables
- `references/collect.md` — Task 1 (COLLECT) execution steps
- `references/recon.md` — Task 3 (RECON) evidence collection — playwright-cli browser sweep
- `references/generate.md` — Task 4 (GENERATE) execution steps — single-agent, writes all specs from recon evidence, 0 browser
- `references/run.md` — Task 5 (RUN) execution steps
- `references/heal.md` — Task 6 (HEAL) execution steps — uses playwright-cli for inspection
- `references/heal-manual.md` — Manual healing fallback

## Assets

None.
