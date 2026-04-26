---
name: ui-react-vitest-msw-test-writer
description: Write comprehensive tests using Vitest and MSW v2 mocks for React applications. Covers API service tests, React hook tests with renderHook, component tests with mocked children, and request validation. Use when implementing test coverage for React code that depends on backend APIs.
---

# UI React Vitest MSW Test Writer

## Overview

Creates comprehensive test suites using MSW (Mock Service Worker) v2 for API services, React hooks, and components. Implements test patterns from TESTING_WITH_MSW.md including happy paths, error scenarios, network failures, and edge cases. Validates through node-code-quality-validator.

## Workflow

Do not add workflow steps to the main task list—execute directly.

### Task 1 - ANALYZE

**Purpose**: Identify code to test and determine test patterns.

**How to execute**:
- Read the source file(s) to be tested
- Identify the type: API service, React hook, or component
- Check for existing MSW handlers in `src/test/msw/handlers/`
- Identify dependencies and external API calls
- Determine required test scenarios (success, errors, edge cases)
- See [references/test-patterns.md](references/test-patterns.md)

**Next Step**: Proceed to Task 2.

### Task 2 - SETUP

**Purpose**: Ensure MSW infrastructure and handlers exist.

**How to execute**:
- Verify `src/test/setup.ts` exists with MSW lifecycle (beforeAll, afterEach, afterAll)
- Verify `src/test/msw/server.ts` exists with setupServer instance
- Check if required handlers exist in `src/test/msw/handlers/`
- If handlers missing for the domain:
  - Create `src/test/msw/handlers/[domain]-handlers.ts` with fixtures and handlers
  - Register in `src/test/msw/handlers/index.ts`
  - Re-export fixtures from index
- See [references/msw-setup.md](references/msw-setup.md)

**Next Step**: Proceed to Task 3.

### Task 3 - IMPLEMENT

**Purpose**: Write test suite with comprehensive coverage.

**How to execute**:
- Create test file co-located with source: `[filename].test.ts` or `[filename].test.tsx`
- Import required testing utilities based on pattern:
  - API services: `describe`, `it`, `expect` from vitest
  - React hooks: `renderHook`, `act`, `waitFor` from @testing-library/react
  - Components: `render`, `screen`, `act`, `waitFor` from @testing-library/react
- Import `http`, `HttpResponse` from msw
- Import `server` from test/msw/server
- Import fixtures from test/msw/handlers/index
- Write tests following patterns in [references/test-patterns.md](references/test-patterns.md):
  - **Pattern 1**: API service tests (pure functions)
  - **Pattern 2**: React hook tests (renderHook + waitFor)
  - **Pattern 3**: Component tests (with mocked children)
  - **Pattern 4**: Request body capture tests
- Include tests for:
  - Happy path (default handlers)
  - 400/404/500 error responses (server.use override)
  - Network errors (HttpResponse.error)
  - Edge cases specific to the code
- Follow gotchas in [references/gotchas.md](references/gotchas.md)

**File placement**:
```
src/api/services/
  items.ts
  items.test.ts          # co-located test

src/features/ItemSearch/
  ItemSearch.tsx
  ItemSearch.test.tsx    # co-located test
  hooks/
    useItemSearch.ts
    useItemSearch.test.ts
```

**Next Step**: Proceed to Task 4.

### Task 4 - VALIDATION

**Purpose**: Run node-code-quality-validator to ensure tests pass.

**How to execute**:
- Spawn sub-agent: `Use node-code-quality-validator skill. Validate the project. Target: [PROJECT_DIR].`
- Fix issues (failing tests, type errors, lint issues)
- Re-run validation until all tests pass

**Final Steps**:
- Report test coverage added: X tests for [filename]
- Output: `MSW tests implemented successfully.`
