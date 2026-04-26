# Configuration Files to Read

Read these files from the project root to gather tech stack information. Only read files that exist.

## Required
- `package.json` — Dependencies, scripts, and metadata

## Optional (read available ones)
- `tsconfig.json` — TypeScript configuration
- `vite.config.js` | `vite.config.ts` — Vite build configuration
- `webpack.config.js` — Webpack build configuration
- `.eslintrc.js` | `.eslintrc.json` | `eslint.config.js` — Linting configuration
- `.prettierrc` | `prettier.config.js` — Formatting configuration
- `tailwind.config.js` | `tailwind.config.ts` — Tailwind CSS configuration
- `vitest.config.js` | `vitest.config.ts` — Vitest configuration
- `jest.config.js` — Jest configuration
- `playwright.config.ts` — Playwright E2E configuration

## Package Manager Detection
- `package-lock.json` → npm
- `yarn.lock` → Yarn
- `pnpm-lock.yaml` → pnpm
- `bun.lockb` → Bun

## Discovery
Use Glob to find config files: `*.config.js`, `*.config.ts`, `.eslintrc.*`
