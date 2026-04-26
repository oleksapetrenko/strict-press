# Quality Validation Instructions

Run type-check, lint, format, and test. Fix issues and re-run until zero errors.

## Prerequisites
- `package.json` exists
- `node_modules/` exists (run install first)

## Infer Commands from package.json

Read the `scripts` section. For each category, use the script if present, else use fallback when the tool is in devDependencies:

| Category   | Script names to check     | Fallback command                                                                 |
|------------|---------------------------|-----------------------------------------------------------------------------------|
| Type-check | `type-check`, `typecheck` | `npx tsc --noEmit` if `typescript` in devDependencies                             |
| Lint       | `lint`                    | `npx eslint .` if `eslint` in devDependencies                                      |
| Format     | —                         | `npx prettier --check "src/**/*.{ts,tsx,js,jsx,css,json}"` if `prettier` in devDependencies (use `--write` glob from format script if present) |
| Test       | `test`                    | Skip if not present                                                              |

Only include scripts for tools actually configured. Run commands in parallel.

## Severity Mapping
| Source        | Severity     |
|---------------|--------------|
| errors        | blocking     |
| warnings      | non-blocking |
| formatting    | non-blocking |
| ESLint level 2| blocking     |
| ESLint level 1| non-blocking |

## Execution
1. Run quality checks (type-check, lint, format, test)
2. Parse stdout/stderr for file, line, column, message
3. Fix issues: resolve type errors, fix lint violations, format files, fix failing tests
4. Re-run until all checks pass
