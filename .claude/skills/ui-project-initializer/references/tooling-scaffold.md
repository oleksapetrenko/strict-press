# Tooling Scaffold

Add only tools approved in the interview.

## .gitignore

**Required entries:**
```
node_modules
dist
*.local
.DS_Store
.idea
.vscode
*.swp
*.swo
.sdlc-cgen/
```

## ESLint

**.eslintrc.json:** extends eslint:recommended, plugin:react/recommended, plugin:@typescript-eslint/recommended. Parser @typescript-eslint/parser. rules: react/react-in-jsx-scope: off.

**package.json devDependencies:** eslint, @typescript-eslint/eslint-plugin, @typescript-eslint/parser, eslint-plugin-react

## Prettier

**.prettierrc:** semi false, singleQuote true, tabWidth 2, trailingComma es5

**package.json devDependencies:** prettier

## Vitest

**vitest.config.ts:** plugins [react|vue], test.environment jsdom

**package.json:** scripts.test vitest, devDependencies vitest jsdom @testing-library/react @testing-library/jest-dom

## MSW

**NEVER** create mock handlers or fixtures beyond the health endpoint—only initial setup.

**Files:**
- src/mocks/browser.ts (setupWorker)
- src/mocks/node.ts (setupServer)
- src/mocks/handlers/index.ts
- src/mocks/handlers/health.ts

**Health handler (verification):**
```typescript
// handlers/health.ts
import { http, HttpResponse } from 'msw'
export const healthHandlers = [
  http.get('/api/v1/health', () => HttpResponse.json({ status: 'healthy' }))
]
```
handlers/index.ts: `export const handlers = [...healthHandlers]`

**Example page:** On mount (useEffect/onMounted), fetch('/api/v1/health'). Display "MSW: healthy" on success or "MSW: not running" on error. Confirms MSW is configured.

**Scripts:** dev (no MSW), dev:msw (with MSW). .env.msw: VITE_MSW_ENABLED=true

**Entry:** Conditionally import mocks when VITE_MSW_ENABLED or NEXT_PUBLIC_MSW_ENABLED

**Init:** npx msw init public/ --save
