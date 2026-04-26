# Task 1 — COLLECT: Execution Steps

Strict step-by-step procedure for Task 1. Execute in order. Do not skip steps.

---

## Step 0: Close Any Stale Browser Session (if one exists)

Check for stale sessions via Bash:
```bash
playwright-cli list 2>&1
```
- Returns session names → close each one: `playwright-cli -s=[NAME] close`
- Returns empty or error → no sessions, skip

Never call `close` without listing first — it errors when no session exists.

---

## Step 1: Validate Test Suite Input

Check the invoking message for a test suite file source. A valid test suite input is:

- A file path to a test suite markdown file (e.g. `.playwright-output/test-suites/story-id-feature-name.md`)
- An explicit reference to a test suite already in the project workspace

**NOT valid input**:
- A story or feature name alone (e.g. "the container list feature") — this is a label, not a file
- Assumed test content from general knowledge
- Unreferenced prior chat history

**If NO valid test suite input found** → **STOP**: ask user to provide a path to the test suite markdown file. Do not proceed.

**If a path was found**, validate:
1. File exists and is readable → if not, **STOP**: file not found.
2. Has a `## Test Cases` section with content → if missing or empty, **STOP**: not a valid test suite.
3. Has a `## Execution Notes` section → if missing, **warn** (Base URL will need to be provided manually). Do not stop.

---

## Step 2: Confirm Run Mode

Always Create + Run. Video/screenshot/trace settings are fixed in `playwright.config.ts` (retain-on-failure / only-on-failure).

---

## Step 3: Validate URL (Required for all modes)

Check for a valid Base URL. A valid URL is:
- Full URL in message (e.g. `http://your-app-url`, `http://your-app-url/containers`)
- Explicit mention (e.g. "base URL http://your-app-url/containers", "route /containers")
- **Execution Notes** in the test suite file — read the test suite and check for "Base URL:" or "Base URL" section; if a full URL with path is specified, use it

**If NO valid URL found** → **STOP**: ask user to provide the full URL to the page under test. Do not proceed.

---

## Step 4: Verify App Is Reachable

Confirm the app at `[BASE_URL]` responds before proceeding. Send an HTTP request with a 5-second timeout.

- Any HTTP response received → proceed.
- Connection refused, timeout, or DNS failure → **STOP**: "App not reachable at [BASE_URL]. Start the dev server and retry."

Do not proceed to SETUP or RECON with an unreachable server — RECON's browser session will silently hang on page load.

---

## Step 5: Collect Optional Inputs

Record from invoking message or ask if missing:

| Input | Required | Default |
|---|---|---|
| **Base URL** | Yes (validated in Step 3) | — |
| **Output path** | No | `test-suites/[suite-slug]/` in `.playwright-output/` |
| **Playwright config path** | No | `.playwright-output/playwright.config.ts` |
| **API data strategy** | No — ask if not specified: "MSW or Real API?" | `real_api` |
| **Open HTML report** | No — ask if not specified | `true` |

Note: `@api-negative` TCs always use `page.route()` regardless of API data strategy.

**Validation gate**: Test suite input confirmed, run mode determined, Base URL confirmed and reachable, optional inputs recorded. Proceed to Task 2.
