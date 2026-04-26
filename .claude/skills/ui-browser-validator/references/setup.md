# Task 1 — Setup: Execution Steps

Strict step-by-step procedure for Task 1. Execute in order. Do not skip steps.

---

## Step 1: Verify Project Structure

- Check `package.json` exists
- Check `node_modules/` exists
- If either is missing → stop

## Step 2: Verify agent-browser

- Run `agent-browser --version` (global) or `npx agent-browser --version` (local)
- If neither works → **ask the user** to install agent-browser: "agent-browser is not installed. Would you like to install it? Options: (1) Global: `npm install -g agent-browser`, (2) Local: `npm install agent-browser` or `npm install -D agent-browser`."
- Output blocking issue `{ summary: "agent-browser is not installed. Install globally: npm install -g agent-browser, or locally: npm install agent-browser", issues: [...] }`
- **STOP**. Do not start server or run browser tasks.

## Step 3: Resolve Dev Script and Port

- **Dev script**: Prefer `dev:msw` → `dev:mock` → `dev` → `start` (first available in package.json)
- **Port**: From `vite.config.ts` (server.port) or defaults

## Step 4: Resolve Routes

- Parse router (e.g. `path="/..."` in App.tsx), or from `PLAN_IMPLEMENTATION.md`, or `["/"]`

## Step 5: Extract Requirements and Elements

- **Requirements**: Parse PLAN_IMPLEMENTATION.md and user message for required sections, elements, layout. Use for all screen analysis modes.
- **Needed elements**: From PLAN if present; else skip element check

## Step 6: Extract Figma Links and Verify MCP

- Parse PLAN_IMPLEMENTATION.md and user message for all Figma URLs
- Extract `fileKey` and `nodeId` (normalize hyphen to colon in node-id when needed for API)
- Build list per route
- If any Figma links exist → verify **Figma MCP** available (`get_screenshot`); enable Figma mode in screen analyzer

## Step 7: Run Dev Server

- Run dev script in background from project root

## Step 8: Wait for Readiness

- Poll `http://localhost:PORT` until 200
- Wait up to 5–10 seconds
- If server does **not** become ready (no 200 within timeout):
  - Output issue summary: `{ summary: "Dev server failed to start. Possible causes: port in use, script error, build failure.", issues: [...] }`
  - Stop the process
  - **STOP**. Do not proceed to Task 2.

---

**Next Step**: Proceed to Task 2 (CONSOLE) only if agent-browser is installed and dev server responds with 200.
