# Task 3 — Quality Review: Execution Steps

Strict step-by-step procedure for Task 3. Execute in order. Do not skip steps.

---

## Step 1: Collect Changed Files

- Identify all files created or modified during implementation (Task 2)
- Create a list of file paths relative to project root
- Include feature, component, hook, API, type, style, and test files

## Step 2: Spawn Sub-Agent

```
Use Task tool with subagent_type="general-purpose"
```
- Do not pass any context, sub-agent should start with clean context.

**Sub-agent prompt template**:
```
Use common-quality-enhancer skill and follow its workflow exactly.

Refactor files according to rules table.

Refactor files:
[PROVIDE LIST OF CHANGED FILES - one per line with full paths]

Rules table: .claude/skills/ui-react-feature-developer/references/rules.md
```

## Step 3: Process Results

- **Success** (sub-agent reports "Task was refactored."): Proceed to Task 4.
- **Failure** (sub-agent reports errors, does not complete, or produces unexpected output):
  1. Review the error output and identify the cause.
  2. If fixable: apply fixes manually, then re-run Step 2 (increment attempt count).
  3. Maximum 3 attempts total. If still failing after 3 attempts: present issues to the user for decision. Output: `Quality review failed after 3 attempts. [Describe issues]. User decision required: fix manually, skip quality review, or adjust scope.`
  4. Do NOT proceed to Task 4 until quality review passes or user explicitly approves skipping it.
