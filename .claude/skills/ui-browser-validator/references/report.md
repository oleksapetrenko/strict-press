# Task 4 — Report: Execution Steps

Strict step-by-step procedure for Task 4. Execute in order. Do not skip steps.

---

## Step 1: Stop and Cleanup

- Stop dev server
- Delete temp files (e.g. `.sdlc-cgen/ui/temp/`)
- `agent-browser close`
- Do not leave dev server or browser running.

## Step 2: Output

- Map all collected issues to the issue schema (see SKILL.md References)
- Output `{ summary, issues }` to stdout
- If issues exist: also write `.sdlc-cgen/validations/browser_issues_[HASH].json` (generate hash e.g. `openssl rand -hex 8`) and report path

---

**Final**: Output structured issue list per schema. Stdout always; file only when issues exist.
