---
name: qa-playwright-env-setup
description: Initializes and verifies the Playwright environment in .playwright-output/. Installs @playwright/test and @playwright/cli, creates config and seed file, installs playwright-cli skills. Use as a prerequisite before qa-playwright-automation.
metadata:
  version: 2.0.0
---

# QA Playwright Env Setup

Initializes and verifies Playwright environment in `.playwright-output/` and installs `playwright-cli` with its agent skills.

**Scope**: Sets up `package.json`, installs `@playwright/test` and `@playwright/cli`, creates `playwright.config.ts` and `seed.spec.ts` if missing, installs playwright-cli skill docs for the agent. No MCP tools required — everything runs via CLI.

## Critical Rules

- Create task list. Execute in strict order. Never skip tasks.
- ALL Playwright files MUST be in `.playwright-output/` ONLY. NEVER create `package.json`, `playwright.config.ts`, or `seed.spec.ts` in project root.
- Do not proceed to `qa-playwright-automation` until this skill reports all green.

## Workflow

### Task 1 — CHECK-NPM

Check **both** exist:
1. `.playwright-output/package.json`
2. `.playwright-output/node_modules/@playwright/test`

**If either is missing**:
1. Read `assets/package.template.json`
2. Write to `.playwright-output/package.json`
3. Run: `cd .playwright-output && npm install`

**Gate**: Both `.playwright-output/package.json` AND `.playwright-output/node_modules/@playwright/test` exist.

---

### Task 2 — CHECK-CONFIG

Check if `.playwright-output/playwright.config.ts` exists:

**If NOT exists** → create from template:
1. Read `assets/playwright-config.template.ts`
2. Write to `.playwright-output/playwright.config.ts`

**If exists** → validate:
1. Read the file
2. Verify `testDir` points to `test-suites/` subdirectory
3. Verify `testMatch` includes `'**/*.spec.ts'`

**Gate**: `.playwright-output/playwright.config.ts` exists with correct `testDir` and `testMatch`.

---

### Task 3 — CHECK-SEED

Check if `.playwright-output/test-suites/seed.spec.ts` exists:

**If NOT exists**:
1. Create directory `.playwright-output/test-suites/` if needed
2. Read `assets/seed.spec.template.ts`
3. Write to `.playwright-output/test-suites/seed.spec.ts`

**If old seed exists at `.playwright-output/seed.spec.ts`** (wrong location):
1. Delete `.playwright-output/seed.spec.ts`
2. Ensure correct seed is at `.playwright-output/test-suites/seed.spec.ts`

**Gate**: `.playwright-output/test-suites/seed.spec.ts` exists and contains a valid `test()` block.

---

### Task 4 — CHECK-CLI

Verify `playwright-cli` binary is available:

```bash
ls .playwright-output/node_modules/.bin/playwright-cli
```

**If NOT found** → install:
```bash
cd .playwright-output && npm install @playwright/cli@latest
```
If install fails → STOP: "playwright-cli install failed. Check npm registry access."

Verify binary again after install. If still missing → STOP.

**Gate**: `.playwright-output/node_modules/.bin/playwright-cli` exists.

---

### Task 5 — INSTALL-SKILLS

Install playwright-cli agent skill docs:

Check if `.claude/skills/playwright-cli/` exists:
```bash
ls .claude/skills/playwright-cli 2>/dev/null
```

**If NOT exists** → install:
```bash
cd .playwright-output && ./node_modules/.bin/playwright-cli install --skills
```

This writes official command docs to `.claude/skills/playwright-cli/` — prevents agent hallucination of CLI syntax.

**If already exists** → skip.

**Important**: Skills are loaded by Claude Code at session start. If just installed for the first time → report: "playwright-cli skills installed. **Restart this Claude Code session** for skills to be active in the agent skill system."

**Gate**: `.claude/skills/playwright-cli/` exists.

---

## Output

On success, report:

```
OK: Playwright env ready
  npm:          .playwright-output/node_modules/@playwright/test — OK
  config:       .playwright-output/playwright.config.ts — OK
  seed:         .playwright-output/test-suites/seed.spec.ts — OK
  playwright-cli: .playwright-output/node_modules/.bin/playwright-cli — OK
  cli-skills:   .claude/skills/playwright-cli/ — OK
```

If skills were just installed for the first time, append:
```
⚠ Restart Claude Code session to activate playwright-cli skills.
```

## Assets

- `assets/package.template.json` — package.json with @playwright/test and @playwright/cli
- `assets/playwright-config.template.ts` — Playwright config with video/screenshot/trace on failure
- `assets/seed.spec.template.ts` — minimal valid seed test file
