---
name: node-code-quality-validator
description: Validate Node.js projects through type-check, lint, format, and test steps. Use when validating apps to detect errors and issues. Writes JSON file only when issues are found.
---

# Node Code Quality Validator

## Overview

Validates Node.js projects for type errors, lint, format, and test issues. Runs checks in parallel, writes JSON only when issues exist. Read-only—no fixes or recommendations.

**ALWAYS** use AskUserQuestion when asking the user for clarification, missing information, or decisions — never ask in plain text only.

## Workflow

Perform validation in three steps.

### 1. PLAN

1. If `package.json` is missing: report blocking issue and stop.
2. If `node_modules/` is missing: report blocking issue and stop.
3. Infer commands per [references/quality-scripts.md](references/quality-scripts.md)

### 2. PERFORM

- Run quality checks in parallel
- Do NOT install dependencies or fix issues
- Collect all issues without stopping at first failure
- For each command: capture stdout/stderr
- Parse errors: file, line, column, message
- Map severity per table:

| Source | Severity |
|--------|----------|
| errors | blocking |
| warnings | non-blocking |
| formatting | non-blocking |
| ESLint level 2 | blocking |
| ESLint level 1 | non-blocking |

### 3. SUMMARY

1. Format output per [references/issue-schema.md](references/issue-schema.md)
2. If no issues: report successful validation and stop.
3. If issues exist: write to `.sdlc-cgen/validations/quality_issues_[HASH].json` (relative to working directory). Generate hash (e.g. `openssl rand -hex 8`). Report path.
