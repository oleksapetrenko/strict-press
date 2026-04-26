# Task 3 — Quality Review: Execution Steps

Strict step-by-step procedure for Task 3. Execute in order. Do not skip steps.

---

## Step 1: Collect Changed Files

- Identify all files created or modified during implementation (Task 2)
- Create a list of file paths relative to project root
- Include entity files, DTO files, repository files, service files, controller files, exception files, configuration files, migration files, and test files

## Step 2: Spawn Sub-Agent

```
Use Task tool with subagent_type="general-purpose"
```

**Sub-agent prompt template**:

Before spawning the sub-agent, resolve the actual path to this skill's `references/rules.md` file and the path to the `common-quality-enhancer` skill. Use the resolved absolute paths in the prompt below.

```
You are a code quality refactoring agent. Use the common-quality-enhancer skill located at [RESOLVED ABSOLUTE PATH TO common-quality-enhancer SKILL] and follow its workflow exactly.

Refactor files according to rules table.

Refactor files:
[PROVIDE LIST OF CHANGED FILES - one per line with full paths]

Rules table: [RESOLVED ABSOLUTE PATH TO THIS SKILL'S references/rules.md]
```

## Step 3: Process Results

- **Success** (sub-agent completes without errors and does not report unresolved issues.): Proceed to Task 4.
- **Failure** (sub-agent reports errors, times out, or explicitly indicates unresolved issues.):
  1. Review the error output and identify the cause.
  2. If fixable: apply fixes manually, then re-run Step 2 (increment attempt count).
  3. Maximum 3 attempts total. If still failing after 3 attempts: present issues to the user for decision. Output: `Quality review failed after 3 attempts. [Describe issues]. User decision required: fix manually, skip quality review, or adjust scope.`
  4. Do NOT proceed to Task 4 until quality review passes or user explicitly approves skipping it.
