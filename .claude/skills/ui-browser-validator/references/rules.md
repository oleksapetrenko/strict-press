# UI Browser Validator — Rules

## Scope

**ALWAYS** perform read-only validation only. Run the dev server, open routes in agent-browser, and output a structured issue list.

**NEVER** modify source code, create files (except validation output when issues exist), or interact with forms beyond observation.

## Blocking Conditions

Stop immediately and do not proceed when:

- **agent-browser not installed** — Ask user to install; output blocking issue; STOP
- **Dev server not ready** — No 200 within timeout; output issue; STOP
- **Console errors** — Collect ALL errors and ALL warnings; output issue; cleanup; STOP (skip further routes, screen analyzer, report)
- **Route 404/blank** — Empty snapshot or 404; blocking route-navigation; STOP for that route
- **Required elements missing** — From PLAN; blocking; STOP for that route

**Warnings alone** (no errors) → non-blocking; continue.

## Exclusions

**NEVER** report data-related differences:

- Different values in cells
- Element text content that is dynamic or mock data
- List item counts
- Chart data counts
- Mock data variance

Focus on structure, layout, typography, and design compliance.

## Output

- **Always** output `{ summary, issues }` to stdout
- **Only when issues exist**: write `.sdlc-cgen/validations/browser_issues_[HASH].json`; report path
- Map issues to [issue-schema.md](../assets/issue-schema.md)

## Cleanup

- Stop dev server
- Delete temp files
- `agent-browser close` when done
- Do not leave dev server or browser running

## agent-browser Usage

Use agent-browser CLI only. Example: `agent-browser set viewport <w> <h>`, not `setviewport`. See [agent-browser-commands.md](agent-browser-commands.md).
