---
name: common-task-validator
description: Validate files against rules tables. Input rules table path and files to validate. Output JSON file in .sdlc-cgen/validations/ when issues found.
---

# Common Task Validator

## Overview

Validates files against a rules table. Reads rules from markdown table, checks each file against each rule, reports issues. Read-only—no fixes.

**ALWAYS** use AskUserQuestion when asking the user for clarification, missing information, or decisions — never ask in plain text only.

## Input

- **Rules table**: Path to markdown file with rules (table with Rule Name column)
- **Files**: Paths to files to validate

## Workflow

Do not add validation steps to the main task list—execute directly.

### 1. PREPARE

- If rules table path is not provided: stop immediately. Do not proceed.
- If files list is not provided: stop immediately. Do not proceed.
- Read rules table, extract all rules
- Confirm files to validate exist

### 2. VALIDATE

- For each file: validate against every rule in order
- Record pass (file:line – proof) or fail (message)
- Do not skip rules or modify files

### 3. SUMMARY

1. Format per [references/issue-schema.md](references/issue-schema.md)
2. Only write if issues exist: `.sdlc-cgen/validations/rules_issues_[HASH].json` (e.g. `openssl rand -hex 8` for hash)
3. Report result (path if created, or validation passed)
