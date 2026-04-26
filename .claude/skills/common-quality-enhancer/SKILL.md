---
name: common-quality-enhancer
description: Refactors files according to markdown rules tables. Applies fixes rule-by-rule, resolves conflicts, creates files only when rules require. Use when user provides rules table path and file list, or says "refactor according to rules", "apply quality rules", "fix code per rules table", or "refactor files based on rules". Requires rules table path and file list to proceed.
metadata:
  version: 2.1
  category: code-quality
  tags: [refactoring, code-quality, rules, markdown]
---

# Common Quality Enhancer

## Overview

Refactors files according to a rules table. Reads rules from markdown table, applies fixes rule-by-rule to listed files. Resolves conflicts when rules disagree. Creates new files only when rules require it. Strict scope—only listed files are modified.

**ALWAYS** use AskUserQuestion when asking the user for clarification, missing information, or decisions — never ask in plain text only.

## Input

- **Rules table**: Path to markdown file with rules.
- **Files**: Paths to files to refactor (strict scope—only these files)

## Workflow

Do not add refactoring steps to the main task list—execute directly.

### 1. PREPARE

- If rules table path is not provided: stop immediately. Do not proceed.
- If files list is not provided: stop immediately. Do not proceed.
- Read rules table, extract all rules

### 2. REFACTOR (rule-by-rule)

- For each rule (in order):
  - For each file in the files list:
    - Check if file violates the rule
    - If yes: apply fix (edit file)
  - If rule requires new file(s): create only if path is within scope (e.g. under a listed directory or explicitly allowed by rule)
- **Conflict resolution**: When two rules conflict (e.g. "single quotes" vs "double quotes"), decide which rule has higher priority in scope of quality. Use your judgment. Consider: correctness, maintainability, consistency, best practices. The rule that better serves code quality wins.

### 3. SCOPE STRICTNESS

- **Only listed files** may be modified
- **New files**: Create only when a rule explicitly requires it and the target path is derivable from the listed scope
- Do not modify any file not in the files list or not created by a rule

### 4. OUTPUT

- Summary: **Task was refactored.** No artifacts, no reports.
