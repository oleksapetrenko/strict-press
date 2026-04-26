# Task 4 — Code Quality Validation: Execution Steps

Strict step-by-step procedure for Task 4. Execute in order. Do not skip steps.

---

## Step 1: Collect Changed Files

- Identify all files created or modified during implementation (Task 2)
- Create a list of file paths relative to project root
- Include feature, component, hook, API, type, style, and test files

## Step 2: Infer Commands

Read `package.json` scripts and devDependencies to determine available tools:

- **Type-check**: Use `type-check` or `typecheck` script if present; else `npx tsc --noEmit` if `typescript` in devDependencies
- **Lint**: Use `lint` script if present; else `npx eslint .` if `eslint` in devDependencies
- **Format**: Use `format` or `format:check` script if present; else `npx prettier --check "src/**/*.{ts,tsx,js,jsx,css,json}"` if `prettier` in devDependencies
- **Test**: Use `test` script if present; skip if not configured
- Only include commands for tools actually in package.json

## Step 3: Run Quality Checks

- Execute type-check, lint, format, test
- Do NOT run build, dev, start, or any application run commands

## Step 4: Process Results

- **All checks pass**: Output `Feature code quality validation passed.` Proceed to Task 5.
- **Issues found**:
  1. Fix issues in the changed files.
  2. Re-run all checks.
  3. Repeat until all checks pass — maximum 3 fix-and-rerun cycles.
  4. If issues persist after 3 cycles: present remaining issues to the user. Output: `Code quality validation failed after 3 attempts. [X] issues remain. [List issues]. User decision required: fix manually, accept as-is, or adjust scope.`
  5. Do NOT proceed to Task 5 until all checks pass or user explicitly approves.
