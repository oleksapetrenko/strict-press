---
name: ui-msw-developer
description: Implement MSW v2 mock APIs from TypeScript, Zod, OpenAPI, JSON, or text. Creates handlers, fixtures, setup. Use for mock servers and API mocks.
---

# UI MSW Developer

## Overview

Creates mock API implementations using MSW v2. Parses input (TypeScript, Zod, OpenAPI, JSON, text), generates type-safe handlers with CRUD and error scenarios, fixtures, browser/Node setup. Includes health handler and health test. Validation via node-code-quality-validator.

## Workflow

Do not add workflow steps to the main task list—execute directly.

### Task 1 - PREPARE

**Purpose**: Parse input and extract entities.

**How to execute**:
- Identify format: TypeScript, Zod, OpenAPI, JSON, or text
- Extract entities, fields, types, relationships
- See [references/input-parsing.md](references/input-parsing.md)

**Next Step**: Proceed to Task 2.

### Task 2 - IMPLEMENT

**Purpose**: Create types, fixtures, handlers, setup, health test.

**How to execute**:
- Define TypeScript interfaces in `src/mocks/types.ts`
- Create fixtures in `src/mocks/fixtures/[entity].ts` (realistic data, referential integrity)
- Implement handlers in `src/mocks/handlers/[entity].ts` with CRUD, 400/404/500
- Include health handler `GET /api/v1/health` in `handlers/health.ts`
- Setup: `browser.ts` (setupWorker), `node.ts` (setupServer)
- Add `dev:msw` and `dev` (or `dev:api`) scripts to package.json
- Add MSW health test: fetch health endpoint, assert status 200 and `data.status === 'healthy'`
- See [references/handlers.md](references/handlers.md)

**File structure**:
```
src/mocks/
├── browser.ts
├── node.ts
├── types.ts
├── handlers/
│   ├── index.ts
│   ├── health.ts
│   └── [entity].ts
├── fixtures/
│   └── [entity].ts
└── utils/
    ├── responses.ts
    └── delays.ts
```

**Next Step**: Proceed to Task 3.

### Task 3 - VALIDATION

**Purpose**: Run node-code-quality-validator.

**How to execute**:
- Spawn sub-agent: `Use node-code-quality-validator skill. Validate the project. Target: [PROJECT_DIR].`
- Fix issues and re-run until validation passes

**Final Steps**:
- Output: `MSW mocks were implemented successfully.`
