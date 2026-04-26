# MSW Testing Gotchas and Tips

Common pitfalls, workarounds, and best practices when writing tests with MSW v2.

## 1. Fake Timers

**CRITICAL**: **NEVER** use `vi.useFakeTimers()` with `waitFor()`. This breaks async operations and causes tests to hang or fail.

## 2. Web Components in jsdom

**CRITICAL**: jsdom doesn't support Shadow DOM or custom element lifecycle methods. **ALWAYS** mock parent components that use web components.

**Mock Guidelines**:
- **ALWAYS** preserve prop signatures
- **ALWAYS** return simple React elements with `data-testid` attributes
- Implement event handlers that call prop callbacks
- Keep mocks minimal - just enough to test parent logic

## 3. Default vs. Per-Test Handlers

**Handler Scope and Reset Behavior:**

| Concept | Where | Scope | Reset |
|---------|-------|-------|-------|
| **Default handlers** | `handlers/<domain>-handlers.ts` | Active for ALL tests | Never reset |
| **Per-test overrides** | `server.use(...)` in a test | Active only for CURRENT test | Reset after each test |

```typescript
describe("searchItems", () => {
  // Default handler is active automatically
  it("returns success with item data", async () => {
    // Uses default handler from item-handlers.ts
    const result = await searchItems("test");
    expect(result.success).toBe(true);
  });

  it("returns failure on 400 error", async () => {
    // Override default for this test only
    server.use(
      http.post("*/api/v1/items/search", () => {
        return HttpResponse.json(
          { message: "Invalid query" },
          { status: 400 }
        );
      })
    );

    const result = await searchItems("x");
    expect(result.success).toBe(false);
  });

  // After this test, override is removed by afterEach(() => server.resetHandlers())
  // Next test uses default handler again
});
```

## 4. Fixture Data Location

**ALWAYS** keep fixture data in handler files alongside handlers.

```typescript
// GOOD - fixtures in handler file
// src/test/msw/handlers/item-handlers.ts
export const mockItem: ItemDTO = { ... };
export const mockItemSearchResponse: ItemSearchResponse = { ... };
export const itemHandlers = [ ... ];

// src/test/msw/handlers/index.ts
export { mockItem, mockItemSearchResponse } from "./item-handlers";

// src/api/services/items.test.ts
import { mockItem } from "../../../test/msw/handlers/index";
```

**Why**: Single source of truth, easy to find and update, tests import from one place.

## 5. Test File Placement

**ALWAYS** place test files next to the code they test (co-located).

```
GOOD
src/api/services/
  items.ts
  items.test.ts        # co-located

src/features/ItemSearch/
  ItemSearch.tsx
  ItemSearch.test.tsx   # co-located
  hooks/
    useItemSearch.ts
    useItemSearch.test.ts  # co-located
```

**Why**: Easy to find tests, clear what's being tested, simpler imports.

## 6. Import Paths in Tests

**ALWAYS** follow these import rules:
- **ALWAYS** use relative imports for code under test
- **ALWAYS** use absolute imports for test utilities

```typescript
// Testing src/features/ItemSearch/ItemSearch.tsx
import { describe, it, expect } from "vitest";  // absolute
import { render, screen } from "@testing-library/react";  // absolute
import { server } from "../../../test/msw/server";  // relative from test location
import { mockItemSearchResponse } from "../../../test/msw/handlers/index";
import { ItemSearch } from "./ItemSearch";  // relative - co-located
```

## 7. Async/Await in Tests

**CRITICAL**:
- **ALWAYS** `await` async operations
- **ALWAYS** use proper async patterns
- **NEVER** forget to mark test functions as `async` when using `await`

```typescript
// BAD - missing await
it("fetches items", () => {
  const result = searchItems("test");  // Promise, not awaited
  expect(result.success).toBe(true);  // Will fail - result is a Promise
});

// GOOD - properly awaited
it("fetches items", async () => {
  const result = await searchItems("test");
  expect(result.success).toBe(true);
});

// BAD - no wait for state update
it("hook fetches data", () => {
  const { result } = renderHook(() => useItemSearch());
  act(() => result.current.actions.setQuery("test"));
  expect(result.current.state.items).toHaveLength(2);  // Not updated yet
});

// GOOD - wait for async state
it("hook fetches data", async () => {
  const { result } = renderHook(() => useItemSearch());
  act(() => result.current.actions.setQuery("test"));

  await waitFor(() => {
    expect(result.current.state.isLoading).toBe(false);
  });

  expect(result.current.state.items).toHaveLength(2);
});
```

## 8. Unhandled Request Errors

```typescript
// Error: No handler for GET /api/v1/items
it("fetches item", async () => {
  const result = await getItem("item-001");
  // Error: unhandled request
});

// Add handler
// In src/test/msw/handlers/item-handlers.ts
export const itemHandlers = [
  http.get("*/api/v1/items/:id", ({ params }) => {
    return HttpResponse.json(mockItem);
  }),
];

// Register in handlers/index.ts
export const handlers = [
  ...itemHandlers,  // <-- add
];
```

## 9. Request Body Capture

```typescript
it("sends correct request body", async () => {
  let capturedBody: Record<string, unknown> | undefined;

  server.use(
    http.post("*/api/v1/items/search", async ({ request }) => {
      capturedBody = (await request.json()) as Record<string, unknown>;
      return HttpResponse.json(mockItemSearchResponse);
    })
  );

  await searchItems("test", 10, ["ACTIVE"]);

  expect(capturedBody).toEqual({
    query: "test",
    limit: 10,
    statuses: ["ACTIVE"],
  });
});
```

## 10. Test Organization

**ALWAYS** structure tests with happy path first, then errors, then edge cases.

```typescript
describe("searchItems", () => {
  // Happy path
  it("returns success with item data", async () => { ... });

  // Error scenarios
  it("returns failure on 400 error", async () => { ... });
  it("returns failure on 404 error", async () => { ... });
  it("returns failure on 500 error", async () => { ... });
  it("returns failure on network error", async () => { ... });

  // Edge cases
  it("returns empty array when no results", async () => { ... });
  it("handles special characters in query", async () => { ... });
});
```

## 11. Debugging Failing Tests

**CRITICAL** - Follow this checklist in order:

1. **ALWAYS** check if MSW server started: Look for `beforeAll(() => server.listen())` in setup.ts
2. **ALWAYS** check handler URL pattern: Use `*` prefix - `*/api/v1/endpoint`
3. **ALWAYS** check handler is registered: Verify in `handlers/index.ts`
4. **ALWAYS** check async/await: All API calls must be awaited
5. **ALWAYS** check waitFor timeout: May need longer timeout for debounced operations
6. Use `screen.debug()` to see rendered DOM in component tests
