# Task 4 — Code Quality Validation: Execution Steps

Strict step-by-step procedure for Task 4. Execute in order. Do not skip steps.

---

## Step 1: Collect Changed Files

- Identify all files created or modified during implementation (Task 2)
- Create a list of file paths relative to project root
- Include component files, type files, style files, and test files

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

- If issues found: fix them in the changed files, re-run checks
- Repeat until all checks pass
- Output: `Components were implemented successfully.`
