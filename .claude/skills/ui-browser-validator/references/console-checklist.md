# Task 2 — Console Checklist: Execution Steps

Strict step-by-step procedure for Task 2. Execute per route. Do not skip steps.

---

## Step 1: Set Viewport

```
agent-browser set viewport 1280 720
```

## Step 2: Open Route

```
agent-browser open http://localhost:PORT/route
```

## Step 3: Wait

```
agent-browser wait 500
```

## Step 4: Snapshot

```
agent-browser snapshot -i
```

- Empty or 404 → blocking route-navigation. Record issue.

## Step 5: Console and Errors

```
agent-browser console
agent-browser errors
```

- **If any errors exist**: Collect ALL errors and ALL warnings. Output issue summary. Cleanup (stop server, close browser). **STOP**. Do not proceed to further routes, Task 3, or Task 4.
- **Warnings alone** (no errors) → non-blocking; continue.

## Step 6: Elements Check

- If needed elements (from PLAN) are missing → blocking. Record issue.
- Else pass.

---

**Next Step**: If console errors found → STOP. Else proceed to Task 3 (SCREEN ANALYZER) when analysis is needed; otherwise Task 4 (REPORT).
