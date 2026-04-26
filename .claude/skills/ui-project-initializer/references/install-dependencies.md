# Install & Check Dependencies

Run after scaffolding (Task 5). Use package manager from foundation interview.

## Install Commands
- **npm**: `npm install`
- **pnpm**: `pnpm install`
- **yarn**: `yarn install`
- **bun**: `bun install`

## Check Install Response
- Check exit code (0 = success)
- Parse stderr/stdout for errors: peer dependency conflicts, missing packages, network failures
- If failed: resolve version conflicts (update to compatible versions, add missing peer deps explicitly), fix package.json, retry
- **Do NOT use** unsafe methods: `--legacy-peer-deps`, `--force`, `--no-frozen-lockfile` to bypass. Version issues must be resolved properly.

## Check Deprecations
- **npm**: `npm outdated`, `npm ls` (deprecation warnings in output)
- **pnpm**: `pnpm outdated`, `pnpm why <pkg>`
- **yarn**: `yarn outdated`, `yarn why <pkg>`
- **bun**: `bun outdated`

## Resolution Priority
1. Blocking: Install fails → must resolve before Task 7
2. Critical deprecations: Security/unmaintained → document or update
3. Non-blocking deprecations: Document for user, proceed
