# Quality Scripts

How to infer validation commands from `package.json` with minimal overhead.

## Fast Path

Read only the `scripts` section of `package.json`. For each category, use the script if present, else use fallback when the tool is in devDependencies:

| Category    | Script names to check     | Fallback command                                                        |
|-------------|---------------------------|-------------------------------------------------------------------------|
| Type-check  | `type-check`, `typecheck` | `npx tsc --noEmit` if `typescript` in devDependencies                   |
| Lint        | `lint`                    | `npx eslint .` if `eslint` in devDependencies                           |
| Format      | —                         | `npx prettier --check "src/**/*.{ts,tsx,js,jsx,css,json}"` if `prettier` in devDependencies (use `--write` glob from package.json format script if present) |
| Test        | `test`                    | Skip if not present                                                     |

Only include scripts for tools actually configured. Set the PERFORM task description to list commands to run in parallel.
